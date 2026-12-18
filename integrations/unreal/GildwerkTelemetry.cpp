// Gildwerk telemetry for Unreal Engine 5 - see GildwerkTelemetry.h for setup.
#include "GildwerkTelemetry.h"

#include "Engine/GameInstance.h"
#include "Engine/World.h"
#include "HttpManager.h"
#include "HttpModule.h"
#include "Interfaces/IHttpRequest.h"
#include "Interfaces/IHttpResponse.h"
#include "Misc/ConfigCacheIni.h"
#include "Misc/FileHelper.h"
#include "Misc/Guid.h"
#include "Misc/Paths.h"
#include "Misc/CommandLine.h"
#include "Misc/App.h"
#include "HAL/FileManager.h"
#include "HAL/PlatformProcess.h"
#include "HAL/PlatformTime.h"
#include "Modules/ModuleManager.h"
#include "Framework/Application/SlateApplication.h"

DEFINE_LOG_CATEGORY_STATIC(LogGildwerkTelemetry, Log, All);

// Names differ from GildwerkReport.cpp on purpose: both files may end up in one unity build.
static const TCHAR* GildwerkTelSection = TEXT("Gildwerk");
static const int32 GildwerkTelQueueMax = 200;
static const double GildwerkTelMaxGap = 300.0;    // longer gaps (standby, debugger) are not counted
static const double GildwerkTelRetrySeconds = 15.0;
static const double GildwerkTelQuitBudget = 2.0;  // seconds the end report may delay quitting

static FString GildwerkTelQuote(const FString& In)
{
	FString Out = TEXT("\"");
	for (const TCHAR C : In)
	{
		if (C == TEXT('"') || C == TEXT('\\')) { Out.AppendChar(TEXT('\\')); Out.AppendChar(C); }
		else if (C < 32) { Out += FString::Printf(TEXT("\\u%04x"), (int32)C); }
		else { Out.AppendChar(C); }
	}
	Out.AppendChar(TEXT('"'));
	return Out;
}

/** PortalUrl from -GildwerkUrl= or DefaultGame.ini. UE cuts an unquoted value at "//" (comment), leaving "https:":
 *  then the line is read from the file itself and a warning asks for quotes. Only https (or a local http address) is used. */
static FString GildwerkTelPortalUrl()
{
	FString Url;
	FParse::Value(FCommandLine::Get(), TEXT("GildwerkUrl="), Url);
	if (Url.IsEmpty())
	{
		GConfig->GetString(GildwerkTelSection, TEXT("PortalUrl"), Url, GGameIni);
	}
	Url.TrimStartAndEndInline();
	Url.TrimQuotesInline();
	if (!Url.IsEmpty() && !Url.Contains(TEXT("://")))
	{
		FString Raw, Section;
		if (FFileHelper::LoadFileToString(Raw, *(FPaths::ProjectConfigDir() / TEXT("DefaultGame.ini"))))
		{
			TArray<FString> Lines;
			Raw.ParseIntoArrayLines(Lines);
			for (FString Line : Lines)
			{
				Line.TrimStartAndEndInline();
				if (Line.StartsWith(TEXT("[")))
				{
					Section = Line;
				}
				else if (Section == TEXT("[Gildwerk]") && Line.StartsWith(TEXT("PortalUrl="), ESearchCase::IgnoreCase))
				{
					FString Value = Line.Mid(10);
					int32 Semi = INDEX_NONE;
					if (!Value.StartsWith(TEXT("\"")) && Value.FindChar(TEXT(';'), Semi))
					{
						Value.LeftInline(Semi);
					}
					Value.TrimStartAndEndInline();
					Value.TrimQuotesInline();
					if (Value.Contains(TEXT("://")))
					{
						Url = Value;
					}
				}
			}
		}
		UE_LOG(LogGildwerkTelemetry, Warning, TEXT("PortalUrl in DefaultGame.ini must be in quotes, e.g. PortalUrl=\"https://portal.example.com\" (UE reads // as a comment). %s"),
			Url.Contains(TEXT("://")) ? *(TEXT("Using the value from the file: ") + Url) : TEXT("Telemetry disabled."));
	}
	while (Url.RemoveFromEnd(TEXT("/"))) {}
	Url.RemoveFromEnd(TEXT("/api"));
	const bool bLocal = Url.StartsWith(TEXT("http://localhost")) || Url.StartsWith(TEXT("http://127.0.0.1")) || Url.StartsWith(TEXT("http://[::1]"));
	if (!Url.IsEmpty() && !Url.StartsWith(TEXT("https://")) && !bLocal)
	{
		UE_LOG(LogGildwerkTelemetry, Warning, TEXT("PortalUrl must start with https:// (or http://localhost / http://127.0.0.1), telemetry disabled: '%s'"), *Url);
		Url.Empty();
	}
	return Url;
}

void UGildwerkTelemetrySubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	PortalUrl = GildwerkTelPortalUrl();
	GConfig->GetString(GildwerkTelSection, TEXT("BuildLabel"), BuildLabel, GGameIni);
	GConfig->GetString(GildwerkTelSection, TEXT("Project"), Project, GGameIni);
	GConfig->GetBool(GildwerkTelSection, TEXT("TelemetryDefault"), bTelemetryDefault, GGameIni);
	GConfig->GetBool(GildwerkTelSection, TEXT("TestRun"), bTestRun, GGameIni);
	GConfig->GetFloat(GildwerkTelSection, TEXT("BeatSeconds"), BeatSeconds, GGameIni);
	BeatSeconds = FMath::Max(BeatSeconds, 10.f);
	// Game version (Project Settings > Description > Project Version); the class default is 1.0.0.0.
	GConfig->GetString(TEXT("/Script/EngineSettings.GeneralProjectSettings"), TEXT("ProjectVersion"), Version, GGameIni);
	if (Version.IsEmpty())
	{
		Version = TEXT("1.0.0.0");
	}
	LastClock = FPlatformTime::Seconds();
	// Once a second; the time itself comes from the wall clock (FTSTicker only passes the duration of the last frame).
	TickHandle = FTSTicker::GetCoreTicker().AddTicker(FTickerDelegate::CreateUObject(this, &UGildwerkTelemetrySubsystem::Tick), 1.0f);
	if (!IsTelemetryEnabled() || PortalUrl.IsEmpty())
	{
		return;
	}
	LoadQueue();
	// Last session did not end cleanly: report it as a crash first.
	FString Old;
	const FString Marker = Dir() / TEXT("session.json");
	if (FFileHelper::LoadFileToString(Old, *Marker) && Old.Len() > 2)
	{
		Send(TEXT("game/session"), Old.Replace(TEXT("\"state\":\"beat\""), TEXT("\"state\":\"crash\"")));
	}
	StartSession();
}

void UGildwerkTelemetrySubsystem::StartSession()
{
	Session = FGuid::NewGuid().ToString(EGuidFormats::Digits).ToLower();
	StartedUtc = FDateTime::UtcNow().ToIso8601();   // e.g. 2026-12-17T09:30:00.000Z
	Played = Opened = 0;
	Errors = Matches = 0;
	NextBeat = BeatSeconds;
	LastClock = FPlatformTime::Seconds();
	Send(TEXT("game/session"), Body(TEXT("start")));
	WriteMarker();
}

void UGildwerkTelemetrySubsystem::Deinitialize()
{
	FTSTicker::GetCoreTicker().RemoveTicker(TickHandle);
	if (!Session.IsEmpty() && IsTelemetryEnabled())
	{
		Advance();
		Send(TEXT("game/session"), Body(TEXT("end")));
	}
	bShutdown = true;
	// Save first: whatever is not confirmed (including end) is on disk now and follows at the next start if the
	// portal does not answer in time. Lines that arrive below are removed from the file again.
	SaveQueue();
	IFileManager::Get().Delete(*(Dir() / TEXT("session.json")));
	if (!Key().IsEmpty() && !PortalUrl.IsEmpty() && FModuleManager::Get().IsModuleLoaded(TEXT("HTTP")))
	{
		const double Until = FPlatformTime::Seconds() + GildwerkTelQuitBudget;
		while (Outbox.Num() > 0 && !bShutdownFailed && FPlatformTime::Seconds() < Until)
		{
			if (!bInFlight)
			{
				StartRequest(Outbox[0]);
			}
			FHttpModule::Get().GetHttpManager().Tick(0.01f);
			FPlatformProcess::Sleep(0.01f);
		}
	}
	bFinished = true;   // late answers must not touch the queue file any more
	Outbox.Empty();
	Session.Empty();
	Super::Deinitialize();
}

void UGildwerkTelemetrySubsystem::Advance()
{
	const double Now = FPlatformTime::Seconds();
	double Step = Now - LastClock;
	LastClock = Now;
	if (Step < 0.0 || Step > GildwerkTelMaxGap)
	{
		Step = 0.0;
	}
	Opened += Step;
	const UWorld* World = GetGameInstance() ? GetGameInstance()->GetWorld() : nullptr;
	const bool bWorldPaused = World && World->IsPaused();
	// Without a window (dedicated server, -nullrhi) there is no focus to lose.
	const bool bFocused = !FApp::CanEverRender() || !FSlateApplication::IsInitialized() || FSlateApplication::Get().IsActive();
	if (!bPaused && !bWorldPaused && bFocused)
	{
		Played += Step;
	}
}

bool UGildwerkTelemetrySubsystem::Tick(float)
{
	if (Session.IsEmpty())
	{
		LastClock = FPlatformTime::Seconds();
	}
	else
	{
		Advance();
		if (Opened >= NextBeat)
		{
			NextBeat = Opened + BeatSeconds;
			WriteMarker();
			if (IsTelemetryEnabled())
			{
				Send(TEXT("game/session"), Body(TEXT("beat")));
			}
			if (Outbox.Num() > 1)
			{
				SaveQueue();   // a backlog is waiting (no network or no key yet): keep it safe on disk
			}
		}
	}
	Pump();
	return true;
}

void UGildwerkTelemetrySubsystem::ReportEvent(const FString& Name, float Value)
{
	if (Session.IsEmpty() || !IsTelemetryEnabled())
	{
		return;
	}
	// The id makes the event unique: sent twice (e.g. after a timeout although it arrived), it is counted once.
	Send(TEXT("game/events"), FString::Printf(TEXT("{\"session\":%s,\"events\":[{\"id\":%s,\"name\":%s,\"value\":%s}]}"),
		*GildwerkTelQuote(Session), *GildwerkTelQuote(FGuid::NewGuid().ToString(EGuidFormats::Digits).ToLower()),
		*GildwerkTelQuote(Name.Left(40)), *FString::SanitizeFloat(Value)));
}

void UGildwerkTelemetrySubsystem::SetTelemetryEnabled(bool bOn)
{
	const bool bWasOn = IsTelemetryEnabled();
	GConfig->SetBool(GildwerkTelSection, TEXT("Telemetry"), bOn, GGameUserSettingsIni);
	GConfig->Flush(false, GGameUserSettingsIni);
	if (!bOn)
	{
		// Nothing more leaves the game; the portal keeps the session as "running" with the last heartbeat.
		Outbox.Empty();
		Session.Empty();
		IFileManager::Get().Delete(*(Dir() / TEXT("queue.jsonl")));
		IFileManager::Get().Delete(*(Dir() / TEXT("session.json")));
	}
	else if (!bWasOn && Session.IsEmpty() && !PortalUrl.IsEmpty() && !bShutdown)
	{
		StartSession();
	}
}

bool UGildwerkTelemetrySubsystem::IsTelemetryEnabled() const
{
	bool bOn = bTelemetryDefault;
	GConfig->GetBool(GildwerkTelSection, TEXT("Telemetry"), bOn, GGameUserSettingsIni);
	return bOn;
}

FString UGildwerkTelemetrySubsystem::Key() const
{
	FString K;
	GConfig->GetString(GildwerkTelSection, TEXT("Key"), K, GGameUserSettingsIni);
	if (K.IsEmpty())
	{
		FParse::Value(FCommandLine::Get(), TEXT("GildwerkKey="), K);
	}
	return K;
}

FString UGildwerkTelemetrySubsystem::Dir() const
{
	return FPaths::ProjectSavedDir() / TEXT("Gildwerk");
}

FString UGildwerkTelemetrySubsystem::Body(const FString& State) const
{
	FString Player;
	GConfig->GetString(GildwerkTelSection, TEXT("Name"), Player, GGameUserSettingsIni);
	FString Out = FString::Printf(TEXT("{\"session\":%s,\"state\":%s,\"seconds\":%d,\"open_seconds\":%d,\"build\":%s,\"version\":%s,"
		"\"platform\":%s,\"engine\":\"unreal\",\"errors\":%d,\"matches\":%d,\"test\":%s"),
		*GildwerkTelQuote(Session), *GildwerkTelQuote(State), (int32)Played, (int32)Opened, *GildwerkTelQuote(BuildLabel),
		*GildwerkTelQuote(Version), *GildwerkTelQuote(FString(FPlatformProperties::IniPlatformName()).ToLower()),
		Errors, Matches, bTestRun ? TEXT("true") : TEXT("false"));
	if (!Player.IsEmpty())
	{
		Out += TEXT(",\"player\":") + GildwerkTelQuote(Player);
	}
	if (!StartedUtc.IsEmpty())
	{
		Out += TEXT(",\"started\":") + GildwerkTelQuote(StartedUtc);   // real start, also for reports sent later
	}
	return Out + TEXT("}");
}

void UGildwerkTelemetrySubsystem::WriteMarker() const
{
	FFileHelper::SaveStringToFile(Body(TEXT("beat")), *(Dir() / TEXT("session.json")));
}

// ---------------------------------------------------------------- Outbox: one request at a time, in order

void UGildwerkTelemetrySubsystem::Send(const FString& Path, const FString& Json)
{
	FGildwerkTelemetryItem Item;
	Item.Id = NextItemId++;
	Item.Path = Path;
	Item.Json = Json;
	Outbox.Add(MoveTemp(Item));
	const int32 Keep = bInFlight ? 1 : 0;   // never drop the request that is on its way
	while (Outbox.Num() > GildwerkTelQueueMax)
	{
		Outbox.RemoveAt(Keep);
	}
	if (!bShutdown)
	{
		Pump();
	}
}

void UGildwerkTelemetrySubsystem::Pump()
{
	if (bInFlight || bShutdown || Outbox.Num() == 0 || PortalUrl.IsEmpty() || FPlatformTime::Seconds() < RetryAt)
	{
		return;
	}
	if (Key().IsEmpty())
	{
		return;   // wait in memory until the player links the game (or the queue is dropped at quit)
	}
	StartRequest(Outbox[0]);
}

void UGildwerkTelemetrySubsystem::StartRequest(const FGildwerkTelemetryItem& Item)
{
	TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Req = FHttpModule::Get().CreateRequest();
	Req->SetURL(PortalUrl + TEXT("/api/") + Item.Path);
	Req->SetVerb(TEXT("POST"));
	Req->SetHeader(TEXT("Content-Type"), TEXT("application/json"));
	Req->SetHeader(TEXT("X-Api-Key"), Key());
	if (!Project.IsEmpty())
	{
		Req->SetHeader(TEXT("X-K9-Project"), Project);
	}
	Req->SetTimeout(bShutdown ? GildwerkTelQuitBudget : 10.f);
	Req->SetContentAsString(Item.Json);
	TWeakObjectPtr<UGildwerkTelemetrySubsystem> Weak(this);
	const int32 ItemId = Item.Id;
	Req->OnProcessRequestComplete().BindLambda([Weak, ItemId](FHttpRequestPtr, FHttpResponsePtr Res, bool bOk)
	{
		if (UGildwerkTelemetrySubsystem* Self = Weak.Get())
		{
			const int32 Code = Res.IsValid() ? Res->GetResponseCode() : 0;
			// no network or server error: try again later; 2xx done; other 4xx rejected for good (bad data does not get better)
			Self->OnDone(ItemId, !bOk || Code == 0 || Code == 429 || Code >= 500);
		}
	});
	bInFlight = true;
	if (!Req->ProcessRequest())
	{
		OnDone(ItemId, true);
	}
}

void UGildwerkTelemetrySubsystem::OnDone(int32 ItemId, bool bRetry)
{
	if (bFinished)
	{
		return;
	}
	bInFlight = false;
	if (bRetry)
	{
		RetryAt = FPlatformTime::Seconds() + GildwerkTelRetrySeconds;
		if (bShutdown)
		{
			bShutdownFailed = true;   // offline: do not hold up quitting, the queue file has everything
		}
		else
		{
			SaveQueue();
		}
		return;
	}
	const int32 Index = Outbox.IndexOfByPredicate([ItemId](const FGildwerkTelemetryItem& It) { return It.Id == ItemId; });
	if (Index != INDEX_NONE)
	{
		Outbox.RemoveAt(Index);
	}
	const FString File = Dir() / TEXT("queue.jsonl");
	if (Outbox.Num() == 0)
	{
		IFileManager::Get().Delete(*File);
	}
	else if (IFileManager::Get().FileExists(*File))
	{
		SaveQueue();   // keep the copy on disk in step, so nothing is sent twice after a crash
	}
	if (!bShutdown)
	{
		Pump();
	}
}

void UGildwerkTelemetrySubsystem::LoadQueue()
{
	TArray<FString> Lines;
	FFileHelper::LoadFileToStringArray(Lines, *(Dir() / TEXT("queue.jsonl")));
	for (const FString& Line : Lines)
	{
		FString Path, Json;
		if (Line.Split(TEXT("\t"), &Path, &Json) && !Path.IsEmpty() && Json.StartsWith(TEXT("{")))
		{
			FGildwerkTelemetryItem Item;
			Item.Id = NextItemId++;
			Item.Path = Path;
			Item.Json = Json;
			Outbox.Add(MoveTemp(Item));
		}
	}
	while (Outbox.Num() > GildwerkTelQueueMax)
	{
		Outbox.RemoveAt(0);
	}
}

void UGildwerkTelemetrySubsystem::SaveQueue() const
{
	const FString File = Dir() / TEXT("queue.jsonl");
	if (Outbox.Num() == 0 || Key().IsEmpty() || !IsTelemetryEnabled())
	{
		// Without a key nothing is kept on disk: reports of an unlinked game are not collected.
		IFileManager::Get().Delete(*File);
		return;
	}
	TArray<FString> Lines;
	for (const FGildwerkTelemetryItem& Item : Outbox)
	{
		Lines.Add(Item.Path + TEXT("\t") + Item.Json);
	}
	FFileHelper::SaveStringArrayToFile(Lines, *File);
}
