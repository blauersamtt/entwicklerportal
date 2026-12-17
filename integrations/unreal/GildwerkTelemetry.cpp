// Gildwerk telemetry for Unreal Engine 5 - see GildwerkTelemetry.h for setup.
#include "GildwerkTelemetry.h"

#include "HttpModule.h"
#include "Interfaces/IHttpRequest.h"
#include "Interfaces/IHttpResponse.h"
#include "Misc/ConfigCacheIni.h"
#include "Misc/FileHelper.h"
#include "Misc/Guid.h"
#include "Misc/Paths.h"
#include "Misc/CommandLine.h"
#include "Misc/App.h"
#include "HAL/PlatformFileManager.h"
#include "Framework/Application/SlateApplication.h"

static const TCHAR* GildwerkSection = TEXT("Gildwerk");
static const int32 GildwerkQueueMax = 200;

static FString GildwerkQuote(const FString& In)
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

void UGildwerkTelemetrySubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	GConfig->GetString(GildwerkSection, TEXT("PortalUrl"), PortalUrl, GGameIni);
	GConfig->GetString(GildwerkSection, TEXT("BuildLabel"), BuildLabel, GGameIni);
	GConfig->GetString(GildwerkSection, TEXT("Project"), Project, GGameIni);
	GConfig->GetBool(GildwerkSection, TEXT("TelemetryDefault"), bTelemetryDefault, GGameIni);
	GConfig->GetBool(GildwerkSection, TEXT("TestRun"), bTestRun, GGameIni);
	NextBeat = BeatSeconds;
	if (!IsTelemetryEnabled() || PortalUrl.IsEmpty())
	{
		return;
	}
	// Last session did not end cleanly: report it as a crash first.
	FString Old;
	const FString Marker = Dir() / TEXT("session.json");
	if (FFileHelper::LoadFileToString(Old, *Marker) && Old.Len() > 2)
	{
		Send(TEXT("game/session"), Old.Replace(TEXT("\"state\":\"beat\""), TEXT("\"state\":\"crash\"")));
	}
	Session = FGuid::NewGuid().ToString(EGuidFormats::Digits).ToLower();
	Send(TEXT("game/session"), Body(TEXT("start")));
	WriteMarker();
	TickHandle = FTSTicker::GetCoreTicker().AddTicker(FTickerDelegate::CreateUObject(this, &UGildwerkTelemetrySubsystem::Tick), 1.0f);
}

void UGildwerkTelemetrySubsystem::Deinitialize()
{
	FTSTicker::GetCoreTicker().RemoveTicker(TickHandle);
	if (!Session.IsEmpty() && IsTelemetryEnabled())
	{
		// The process ends soon: send the end report now (if it does not arrive, the session simply stays without an end).
		Send(TEXT("game/session"), Body(TEXT("end")));
	}
	IFileManager::Get().Delete(*(Dir() / TEXT("session.json")));
	Super::Deinitialize();
}

bool UGildwerkTelemetrySubsystem::Tick(float DeltaTime)
{
	Opened += DeltaTime;
	const bool bFocused = !FSlateApplication::IsInitialized() || FSlateApplication::Get().IsActive();
	if (!bPaused && bFocused)
	{
		Played += DeltaTime;
	}
	if (Opened >= NextBeat)
	{
		NextBeat = Opened + BeatSeconds;
		WriteMarker();
		if (IsTelemetryEnabled())
		{
			Send(TEXT("game/session"), Body(TEXT("beat")));
		}
	}
	return true;
}

void UGildwerkTelemetrySubsystem::ReportEvent(const FString& Name, float Value)
{
	if (Session.IsEmpty() || !IsTelemetryEnabled())
	{
		return;
	}
	Send(TEXT("game/events"), FString::Printf(TEXT("{\"session\":%s,\"events\":[{\"name\":%s,\"value\":%s}]}"),
		*GildwerkQuote(Session), *GildwerkQuote(Name.Left(40)), *FString::SanitizeFloat(Value)));
}

void UGildwerkTelemetrySubsystem::SetTelemetryEnabled(bool bOn)
{
	GConfig->SetBool(GildwerkSection, TEXT("Telemetry"), bOn, GGameUserSettingsIni);
	GConfig->Flush(false, GGameUserSettingsIni);
	if (!bOn)
	{
		IFileManager::Get().Delete(*(Dir() / TEXT("queue.jsonl")));
		IFileManager::Get().Delete(*(Dir() / TEXT("session.json")));
	}
}

bool UGildwerkTelemetrySubsystem::IsTelemetryEnabled() const
{
	bool bOn = bTelemetryDefault;
	GConfig->GetBool(GildwerkSection, TEXT("Telemetry"), bOn, GGameUserSettingsIni);
	return bOn;
}

FString UGildwerkTelemetrySubsystem::Key() const
{
	FString K;
	GConfig->GetString(GildwerkSection, TEXT("Key"), K, GGameUserSettingsIni);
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
	GConfig->GetString(GildwerkSection, TEXT("Name"), Player, GGameUserSettingsIni);
	FString Out = FString::Printf(TEXT("{\"session\":%s,\"state\":%s,\"seconds\":%d,\"open_seconds\":%d,\"build\":%s,\"version\":%s,"
		"\"platform\":%s,\"engine\":\"unreal\",\"errors\":%d,\"matches\":%d,\"test\":%s"),
		*GildwerkQuote(Session), *GildwerkQuote(State), (int32)Played, (int32)Opened, *GildwerkQuote(BuildLabel),
		*GildwerkQuote(FApp::GetBuildVersion()), *GildwerkQuote(FString(FPlatformProperties::IniPlatformName()).ToLower()),
		Errors, Matches, bTestRun ? TEXT("true") : TEXT("false"));
	if (!Player.IsEmpty())
	{
		Out += TEXT(",\"player\":") + GildwerkQuote(Player);
	}
	return Out + TEXT("}");
}

void UGildwerkTelemetrySubsystem::WriteMarker() const
{
	FFileHelper::SaveStringToFile(Body(TEXT("beat")), *(Dir() / TEXT("session.json")));
}

void UGildwerkTelemetrySubsystem::Enqueue(const FString& Path, const FString& Json)
{
	const FString File = Dir() / TEXT("queue.jsonl");
	TArray<FString> Lines;
	FFileHelper::LoadFileToStringArray(Lines, *File);
	Lines.Add(Path + TEXT("\t") + Json);
	if (Lines.Num() > GildwerkQueueMax)
	{
		Lines.RemoveAt(0, Lines.Num() - GildwerkQueueMax);
	}
	FFileHelper::SaveStringArrayToFile(Lines, *File);
}

void UGildwerkTelemetrySubsystem::Flush()
{
	if (bFlushing)
	{
		return;
	}
	const FString File = Dir() / TEXT("queue.jsonl");
	TArray<FString> Lines;
	if (!FFileHelper::LoadFileToStringArray(Lines, *File) || Lines.Num() == 0)
	{
		return;
	}
	IFileManager::Get().Delete(*File);
	bFlushing = true;
	for (const FString& Line : Lines)
	{
		FString Path, Json;
		if (Line.Split(TEXT("\t"), &Path, &Json))
		{
			Send(Path, Json);
		}
	}
	bFlushing = false;
}

void UGildwerkTelemetrySubsystem::Send(const FString& Path, const FString& Json)
{
	const FString K = Key();
	if (K.IsEmpty() || PortalUrl.IsEmpty())
	{
		return;
	}
	TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Req = FHttpModule::Get().CreateRequest();
	FString Base = PortalUrl.TrimStartAndEnd();
	Base.RemoveFromEnd(TEXT("/"));
	Req->SetURL(Base + TEXT("/api/") + Path);
	Req->SetVerb(TEXT("POST"));
	Req->SetHeader(TEXT("Content-Type"), TEXT("application/json"));
	Req->SetHeader(TEXT("X-Api-Key"), K);
	if (!Project.IsEmpty())
	{
		Req->SetHeader(TEXT("X-K9-Project"), Project);
	}
	Req->SetTimeout(10.f);
	Req->SetContentAsString(Json);
	TWeakObjectPtr<UGildwerkTelemetrySubsystem> Weak(this);
	Req->OnProcessRequestComplete().BindLambda([Weak, Path, Json](FHttpRequestPtr, FHttpResponsePtr Res, bool bOk)
	{
		UGildwerkTelemetrySubsystem* Self = Weak.Get();
		if (!Self)
		{
			return;
		}
		const int32 Code = Res.IsValid() ? Res->GetResponseCode() : 0;
		if (!bOk || Code == 0 || Code == 429 || Code >= 500)
		{
			Self->Enqueue(Path, Json);   // no network or server error: try again later
		}
		else if (!Self->bFlushing)
		{
			Self->Flush();               // delivered (or rejected for good): send what waited
		}
	});
	Req->ProcessRequest();
}
