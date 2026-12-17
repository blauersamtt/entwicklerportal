// Gildwerk report subsystem, see GildwerkReport.h for setup.
// Player-facing texts are Swiss German; translate them freely.

#include "GildwerkReport.h"

#include "Engine/Engine.h"
#include "Engine/GameInstance.h"
#include "Engine/GameViewportClient.h"
#include "Framework/Application/IInputProcessor.h"
#include "Framework/Application/SlateApplication.h"
#include "GenericPlatform/GenericPlatformHttp.h"
#include "HAL/FileManager.h"
#include "HAL/PlatformOutputDevices.h"
#include "HttpModule.h"
#include "InputCoreTypes.h"
#include "Misc/EngineVersion.h"
#include "ImageUtils.h"
#include "Interfaces/IHttpRequest.h"
#include "Interfaces/IHttpResponse.h"
#include "Misc/App.h"
#include "Misc/ConfigCacheIni.h"
#include "Misc/FileHelper.h"
#include "Misc/Guid.h"
#include "Misc/Paths.h"
#include "Misc/SecureHash.h"
#include "Dom/JsonObject.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/JsonWriter.h"
#include "Styling/CoreStyle.h"
#include "UnrealClient.h"
#include "Widgets/Input/SButton.h"
#include "Widgets/Input/SCheckBox.h"
#include "Widgets/Input/SEditableTextBox.h"
#include "Widgets/Input/SMultiLineEditableTextBox.h"
#include "Widgets/Layout/SBorder.h"
#include "Widgets/Layout/SBox.h"
#include "Widgets/SBoxPanel.h"
#include "Widgets/Text/STextBlock.h"

DEFINE_LOG_CATEGORY_STATIC(LogGildwerk, Log, All);

namespace
{
	const TCHAR* Section = TEXT("Gildwerk");

	FString ToJson(const TSharedRef<FJsonObject>& Obj)
	{
		FString Out;
		const TSharedRef<TJsonWriter<>> Writer = TJsonWriterFactory<>::Create(&Out);
		FJsonSerializer::Serialize(Obj, Writer);
		return Out;
	}

	TSharedPtr<FJsonObject> FromJson(const FString& Text)
	{
		TSharedPtr<FJsonObject> Obj;
		const TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(Text);
		return FJsonSerializer::Deserialize(Reader, Obj) ? Obj : nullptr;
	}

	FString Between(const FString& Text, const FString& A, const FString& B)
	{
		const int32 Start = Text.Find(A);
		if (Start == INDEX_NONE) return FString();
		const int32 From = Start + A.Len();
		const int32 End = Text.Find(B, ESearchCase::CaseSensitive, ESearchDir::FromStart, From);
		return End == INDEX_NONE ? FString() : Text.Mid(From, End - From);
	}

	/** PortalUrl from DefaultGame.ini. UE cuts an unquoted value at "//" (comment), leaving "https:": then the line is read
	 *  from the file itself and a warning asks for quotes. */
	FString ReadGildwerkUrl()
	{
		FString Url;
		GConfig->GetString(Section, TEXT("PortalUrl"), Url, GGameIni);
		Url.TrimStartAndEndInline();
		Url.TrimQuotesInline();
		if (Url.IsEmpty() || Url.Contains(TEXT("://")))
		{
			return Url;
		}
		FString Raw, Current;
		if (FFileHelper::LoadFileToString(Raw, *(FPaths::ProjectConfigDir() / TEXT("DefaultGame.ini"))))
		{
			TArray<FString> Lines;
			Raw.ParseIntoArrayLines(Lines);
			for (FString Line : Lines)
			{
				Line.TrimStartAndEndInline();
				if (Line.StartsWith(TEXT("[")))
				{
					Current = Line;
				}
				else if (Current == TEXT("[Gildwerk]") && Line.StartsWith(TEXT("PortalUrl="), ESearchCase::IgnoreCase))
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
		UE_LOG(LogGildwerk, Warning, TEXT("PortalUrl in DefaultGame.ini must be in quotes, e.g. PortalUrl=\"https://portal.example.com\" (UE reads // as a comment). %s"),
			Url.Contains(TEXT("://")) ? *(TEXT("Using the value from the file: ") + Url) : TEXT("Reporting disabled."));
		return Url;
	}

	/** Removes user folder, user name and computer name from text that leaves the machine. */
	FString Scrub(const FString& In)
	{
		FString Out = In;
		const FString Profile = FPlatformMisc::GetEnvironmentVariable(TEXT("USERPROFILE"));
		if (Profile.Len() > 3)
		{
			Out = Out.Replace(*Profile, TEXT("<home>"), ESearchCase::IgnoreCase);
			Out = Out.Replace(*Profile.Replace(TEXT("\\"), TEXT("/")), TEXT("<home>"), ESearchCase::IgnoreCase);
		}
		const FString User = FPlatformProcess::UserName(false);
		if (User.Len() >= 3) Out = Out.Replace(*User, TEXT("<user>"), ESearchCase::IgnoreCase);
		const FString Computer = FPlatformProcess::ComputerName();
		if (Computer.Len() >= 3) Out = Out.Replace(*Computer, TEXT("<pc>"), ESearchCase::IgnoreCase);
		return Out;
	}
}

// ---------------------------------------------------------------- Hotkey

class FGildwerkKeys : public IInputProcessor
{
public:
	FGildwerkKeys(UGildwerkReportSubsystem* InOwner, FKey InKey) : Owner(InOwner), Key(InKey) {}
	virtual void Tick(const float, FSlateApplication&, TSharedRef<ICursor>) override {}
	virtual bool HandleKeyDownEvent(FSlateApplication&, const FKeyEvent& Event) override
	{
		UGildwerkReportSubsystem* Self = Owner.Get();
		if (Self && Event.GetKey() == Key && !Event.IsRepeat())
		{
			Self->OpenReport();
			return true;
		}
		return false;
	}
private:
	TWeakObjectPtr<UGildwerkReportSubsystem> Owner;
	FKey Key;
};

// ---------------------------------------------------------------- Minimal panel (replace with UMG if you like)

class SGildwerkPanel : public SCompoundWidget
{
public:
	SLATE_BEGIN_ARGS(SGildwerkPanel) {}
	SLATE_END_ARGS()

	void Construct(const FArguments&, UGildwerkReportSubsystem* InOwner, bool bHasShot)
	{
		Owner = InOwner;
		const bool bLinked = InOwner->IsLinked();
		TSharedRef<SVerticalBox> Body = SNew(SVerticalBox);
		Body->AddSlot().AutoHeight().Padding(0, 0, 0, 8)[SNew(STextBlock)
			.Text(FText::FromString(bLinked ? TEXT("Bug oder Idee melden") : TEXT("Spiel mit dem Portal verbinden")))
			.Font(FCoreStyle::GetDefaultFontStyle("Bold", 16))];
		if (!bLinked)
		{
			Body->AddSlot().AutoHeight().Padding(0, 0, 0, 8)[SNew(STextBlock).AutoWrapText(true)
				.Text(FText::FromString(TEXT("Einmalig: Der Browser öffnet das Portal, dort anmelden und «Verbinden» drücken. Danach geht es hier von selbst weiter.")))];
			Body->AddSlot().AutoHeight()[SNew(SButton).Text(FText::FromString(TEXT("Mit Portal verbinden")))
				.OnClicked_Lambda([this]() { if (Owner.IsValid()) Owner->StartLink(); return FReply::Handled(); })];
		}
		else
		{
			Body->AddSlot().AutoHeight().Padding(0, 0, 0, 4)[SAssignNew(TitleBox, SEditableTextBox)
				.HintText(FText::FromString(TEXT("Kurzer Titel, z. B. «Einheit bleibt am Tor hängen»")))];
			Body->AddSlot().AutoHeight().Padding(0, 0, 0, 4)[SNew(SBox).HeightOverride(140.f)[SAssignNew(TextBox, SMultiLineEditableTextBox)
				.HintText(FText::FromString(TEXT("Was ist passiert? Was hast du erwartet?")))]];
			Body->AddSlot().AutoHeight()[SAssignNew(IdeaCheck, SCheckBox)[SNew(STextBlock).Text(FText::FromString(TEXT("Das ist eine Idee, kein Fehler")))]];
			Body->AddSlot().AutoHeight()[SAssignNew(ShotCheck, SCheckBox).IsChecked(bHasShot ? ECheckBoxState::Checked : ECheckBoxState::Unchecked)
				.IsEnabled(bHasShot)[SNew(STextBlock).Text(FText::FromString(TEXT("Bildschirmfoto und Protokoll mitschicken")))]];
			Body->AddSlot().AutoHeight().Padding(0, 8, 0, 0)[SNew(SButton).Text(FText::FromString(TEXT("Senden")))
				.OnClicked_Lambda([this]()
				{
					if (Owner.IsValid())
					{
						const bool bAttach = ShotCheck->IsChecked();
						Owner->Submit(TitleBox->GetText().ToString(), TextBox->GetText().ToString(), IdeaCheck->IsChecked(), TEXT("mittel"), bAttach, bAttach);
					}
					return FReply::Handled();
				})];
		}
		Body->AddSlot().AutoHeight().Padding(0, 8, 0, 0)[SAssignNew(Status, STextBlock).AutoWrapText(true)];
		Body->AddSlot().AutoHeight().Padding(0, 8, 0, 0)[SNew(SButton).Text(FText::FromString(TEXT("Schliessen")))
			.OnClicked_Lambda([this]() { if (Owner.IsValid()) Owner->ClosePanel(); return FReply::Handled(); })];

		ChildSlot.HAlign(HAlign_Center).VAlign(VAlign_Center)
		[
			SNew(SBox).WidthOverride(560.f)
			[
				SNew(SBorder).BorderImage(FCoreStyle::Get().GetBrush("WhiteBrush")).BorderBackgroundColor(FLinearColor(0.05f, 0.05f, 0.07f, 0.96f)).Padding(18.f)
				[Body]
			]
		];
	}

	void SetStatus(const FString& Message, bool bOk)
	{
		if (Status.IsValid())
		{
			Status->SetText(FText::FromString(Message));
			Status->SetColorAndOpacity(bOk ? FLinearColor(0.7f, 0.9f, 0.7f) : FLinearColor(1.f, 0.55f, 0.45f));
		}
	}

	void Focus()
	{
		if (TitleBox.IsValid()) FSlateApplication::Get().SetKeyboardFocus(TitleBox, EFocusCause::SetDirectly);
	}

private:
	TWeakObjectPtr<UGildwerkReportSubsystem> Owner;
	TSharedPtr<SEditableTextBox> TitleBox;
	TSharedPtr<SMultiLineEditableTextBox> TextBox;
	TSharedPtr<SCheckBox> IdeaCheck;
	TSharedPtr<SCheckBox> ShotCheck;
	TSharedPtr<STextBlock> Status;
};

// ---------------------------------------------------------------- Subsystem

void UGildwerkReportSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
	Super::Initialize(Collection);
	if (IsRunningDedicatedServer() || IsRunningCommandlet() || !FSlateApplication::IsInitialized())
	{
		return;
	}
	FString HotkeyName = TEXT("F8");
	PortalUrl = ReadGildwerkUrl();
	GConfig->GetString(Section, TEXT("BuildLabel"), BuildLabel, GGameIni);
	GConfig->GetString(Section, TEXT("Hotkey"), HotkeyName, GGameIni);
	GConfig->GetBool(Section, TEXT("AutoSendCrashes"), bAutoSendCrashes, GGameIni);
	GConfig->GetString(Section, TEXT("Key"), ApiKey, GGameUserSettingsIni);
	GConfig->GetString(Section, TEXT("Name"), PlayerName, GGameUserSettingsIni);
	FParse::Value(FCommandLine::Get(), TEXT("GildwerkUrl="), PortalUrl);
	FParse::Value(FCommandLine::Get(), TEXT("GildwerkKey="), ApiKey);
	PortalUrl.TrimStartAndEndInline();
	PortalUrl.TrimQuotesInline();
	while (PortalUrl.RemoveFromEnd(TEXT("/"))) {}
	PortalUrl.RemoveFromEnd(TEXT("/api"));
	if (!PortalUrl.StartsWith(TEXT("https://")) && !PortalUrl.StartsWith(TEXT("http://localhost")) && !PortalUrl.StartsWith(TEXT("http://127.0.0.1"))
		&& !PortalUrl.StartsWith(TEXT("http://[::1]")))
	{
		UE_LOG(LogGildwerk, Warning, TEXT("PortalUrl missing or not https, reporting disabled: '%s'"), *PortalUrl);
		PortalUrl.Empty();
		return;
	}
	Hotkey = FKey(*HotkeyName);
	KeyHook = MakeShared<FGildwerkKeys>(this, Hotkey.IsValid() ? Hotkey : EKeys::F8);
	FSlateApplication::Get().RegisterInputPreProcessor(KeyHook);
	TickHandle = FTSTicker::GetCoreTicker().AddTicker(FTickerDelegate::CreateUObject(this, &UGildwerkReportSubsystem::Tick), 0.25f);
	if (bAutoSendCrashes && IsLinked() && !GIsEditor)
	{
		SendCrashesOfLastRun();
	}
}

void UGildwerkReportSubsystem::Deinitialize()
{
	ClosePanel();
	FTSTicker::GetCoreTicker().RemoveTicker(TickHandle);
	if (KeyHook.IsValid() && FSlateApplication::IsInitialized())
	{
		FSlateApplication::Get().UnregisterInputPreProcessor(KeyHook);
	}
	KeyHook.Reset();
	if (ShotHandle.IsValid())
	{
		UGameViewportClient::OnScreenshotCaptured().Remove(ShotHandle);
	}
	Super::Deinitialize();
}

FString UGildwerkReportSubsystem::Api(const FString& Path) const
{
	return PortalUrl + TEXT("/api/") + Path;
}

void UGildwerkReportSubsystem::SaveKey()
{
	// Plain text in GameUserSettings.ini. On Windows consider CryptProtectData (DPAPI) like the Dominion reference.
	GConfig->SetString(Section, TEXT("Key"), *ApiKey, GGameUserSettingsIni);
	GConfig->SetString(Section, TEXT("Name"), *PlayerName, GGameUserSettingsIni);
	GConfig->Flush(false, GGameUserSettingsIni);
}

bool UGildwerkReportSubsystem::Tick(float)
{
	const double Now = FPlatformTime::Seconds();
	if (bWaitingForShot && Now > ShotDeadline)
	{
		// Screenshot never arrived (e.g. minimized window): open the panel without one.
		bWaitingForShot = false;
		ShowPanel();
	}
	if (!LinkCode.IsEmpty())
	{
		if (Now > LinkUntil)
		{
			LinkCode.Empty();
			SetStatus(TEXT("Zeit abgelaufen. Bitte nochmals «Mit Portal verbinden» drücken."), false);
		}
		else if (Now > NextPoll)
		{
			NextPoll = Now + 2.0;
			PollLink();
		}
	}
	return true;
}

// ---------------------------------------------------------------- Panel and screenshot

void UGildwerkReportSubsystem::OpenReport()
{
	if (PortalUrl.IsEmpty() || !GEngine || !GEngine->GameViewport || bWaitingForShot)
	{
		return;
	}
	if (Panel.IsValid())
	{
		ClosePanel();
		return;
	}
	ShotPng.Reset();
	bWaitingForShot = true;
	ShotDeadline = FPlatformTime::Seconds() + 1.5;
	if (!ShotHandle.IsValid())
	{
		ShotHandle = UGameViewportClient::OnScreenshotCaptured().AddUObject(this, &UGildwerkReportSubsystem::OnShot);
	}
	FScreenshotRequest::RequestScreenshot(false); // without UI, so the panel itself is not in the picture
}

void UGildwerkReportSubsystem::OnShot(int32 Width, int32 Height, const TArray<FColor>& Colors)
{
	UGameViewportClient::OnScreenshotCaptured().Remove(ShotHandle);
	ShotHandle.Reset();
	if (!bWaitingForShot)
	{
		return;
	}
	bWaitingForShot = false;
	if (Width > 0 && Height > 0 && Colors.Num() == Width * Height)
	{
		TArray<FColor> Pixels = Colors;
		int32 W = Width, H = Height;
		if (Width > 1920)
		{
			W = 1920;
			H = FMath::Max(1, FMath::RoundToInt(Height * 1920.f / Width));
			Pixels.SetNumUninitialized(W * H);
			FImageUtils::ImageResize(Width, Height, Colors, W, H, Pixels, false);
		}
		for (FColor& P : Pixels) P.A = 255;
		TArray64<uint8> Png;
		FImageUtils::PNGCompressImageArray(W, H, TArrayView64<const FColor>(Pixels.GetData(), Pixels.Num()), Png);
		ShotPng.Append(Png.GetData(), (int32)Png.Num());
	}
	ShowPanel();
}

void UGildwerkReportSubsystem::ShowPanel()
{
	ClosePanel();
	if (!GEngine || !GEngine->GameViewport)
	{
		return;
	}
	Panel = SNew(SGildwerkPanel, this, ShotPng.Num() > 0);
	GEngine->GameViewport->AddViewportWidgetContent(Panel.ToSharedRef(), 1000);
	Panel->Focus();
	if (!LinkCode.IsEmpty())
	{
		Panel->SetStatus(TEXT("Warte auf die Bestätigung im Browser ..."), true);
	}
}

void UGildwerkReportSubsystem::ClosePanel()
{
	if (Panel.IsValid() && GEngine && GEngine->GameViewport)
	{
		GEngine->GameViewport->RemoveViewportWidgetContent(Panel.ToSharedRef());
	}
	Panel.Reset();
}

void UGildwerkReportSubsystem::SetStatus(const FString& Message, bool bOk)
{
	UE_LOG(LogGildwerk, Log, TEXT("%s"), *Message);
	if (Panel.IsValid()) Panel->SetStatus(Message, bOk);
	OnStatus.Broadcast(Message, bOk);
}

// ---------------------------------------------------------------- Linking

void UGildwerkReportSubsystem::StartLink()
{
	// 32 hex chars; the portal accepts 24..64 and keeps a confirmed code for 15 minutes.
	LinkCode = FGuid::NewGuid().ToString(EGuidFormats::Digits).ToLower();
	LinkUntil = FPlatformTime::Seconds() + 600.0;
	NextPoll = FPlatformTime::Seconds() + 2.0;
	FPlatformProcess::LaunchURL(*(PortalUrl + TEXT("/#/verbinden/") + LinkCode), nullptr, nullptr);
	SetStatus(TEXT("Der Browser ist offen. Dort anmelden und «Verbinden» drücken."), true);
}

void UGildwerkReportSubsystem::PollLink()
{
	TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Request = FHttpModule::Get().CreateRequest();
	Request->SetVerb(TEXT("GET"));
	Request->SetURL(Api(TEXT("game/link?code=") + LinkCode));
	TWeakObjectPtr<UGildwerkReportSubsystem> Weak(this);
	Request->OnProcessRequestComplete().BindLambda([Weak](FHttpRequestPtr, FHttpResponsePtr Response, bool bOk)
	{
		UGildwerkReportSubsystem* Self = Weak.Get();
		if (!Self || !bOk || !Response.IsValid() || Response->GetResponseCode() != 200 || Self->LinkCode.IsEmpty())
		{
			return;
		}
		const TSharedPtr<FJsonObject> Json = FromJson(Response->GetContentAsString());
		if (Json.IsValid() && Json->GetBoolField(TEXT("ready")))
		{
			Self->ApiKey = Json->GetStringField(TEXT("key"));
			Self->PlayerName = Json->GetStringField(TEXT("name"));
			Self->LinkCode.Empty();
			Self->SaveKey();
			if (Self->Panel.IsValid()) Self->ShowPanel();
			Self->SetStatus(TEXT("Verbunden als ") + Self->PlayerName + TEXT("."), true);
		}
	});
	Request->ProcessRequest();
}

// ---------------------------------------------------------------- Sending

void UGildwerkReportSubsystem::SendFile(int32 BugId, const FString& Name, const FString& Mime, const TArray<uint8>& Bytes)
{
	if (Bytes.Num() == 0) return;
	TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Request = FHttpModule::Get().CreateRequest();
	Request->SetVerb(TEXT("PUT"));
	Request->SetURL(Api(FString::Printf(TEXT("bugs/%d/files?name=%s"), BugId, *FGenericPlatformHttp::UrlEncode(Name))));
	Request->SetHeader(TEXT("Content-Type"), Mime);
	Request->SetHeader(TEXT("X-Api-Key"), ApiKey);
	Request->SetContent(Bytes);
	Request->OnProcessRequestComplete().BindLambda([Name](FHttpRequestPtr, FHttpResponsePtr Response, bool bOk)
	{
		UE_LOG(LogGildwerk, Log, TEXT("Attachment %s -> %d"), *Name, bOk && Response.IsValid() ? Response->GetResponseCode() : 0);
	});
	Request->ProcessRequest();
}

void UGildwerkReportSubsystem::Submit(const FString& Title, const FString& Description, bool bIdea, const FString& Severity, bool bWithShot, bool bWithLog)
{
	if (!IsLinked())
	{
		SetStatus(TEXT("Noch nicht mit dem Portal verbunden."), false);
		return;
	}
	if (Title.TrimStartAndEnd().Len() < 3)
	{
		SetStatus(TEXT("Bitte einen Titel mit mindestens 3 Zeichen eingeben."), false);
		return;
	}
	SetStatus(TEXT("Wird gesendet ..."), true);
	TSharedRef<FJsonObject> Body = MakeShared<FJsonObject>();
	Body->SetStringField(TEXT("title"), Title.TrimStartAndEnd().Left(160));
	Body->SetStringField(TEXT("description"), Description.Left(7000));
	Body->SetStringField(TEXT("severity"), Severity);
	if (!BuildLabel.IsEmpty()) Body->SetStringField(TEXT("build"), BuildLabel.Left(80));
	if (bIdea) Body->SetStringField(TEXT("want"), TEXT("idea"));
	if (bWithLog) Body->SetStringField(TEXT("system"), SystemText().Left(2000));

	// The log file this process really writes (also with -log=<name> or -abslog=<path>).
	FString LogFile = FPlatformOutputDevices::GetAbsoluteLogFilename();
	if (LogFile.IsEmpty() || !IFileManager::Get().FileExists(*LogFile))
	{
		LogFile = FPaths::ProjectLogDir() / FString(FApp::GetProjectName()) + TEXT(".log");
	}
	const TArray<uint8> Log = (bWithLog && !bIdea) ? TailOfLog(LogFile, 300 * 1024) : TArray<uint8>();
	const TArray<uint8> Shot = (bWithShot && !bIdea) ? ShotPng : TArray<uint8>();

	TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Request = FHttpModule::Get().CreateRequest();
	Request->SetVerb(TEXT("POST"));
	Request->SetURL(Api(TEXT("game/report")));
	Request->SetHeader(TEXT("Content-Type"), TEXT("application/json; charset=utf-8"));
	Request->SetHeader(TEXT("X-Api-Key"), ApiKey);
	Request->SetContentAsString(ToJson(Body));
	TWeakObjectPtr<UGildwerkReportSubsystem> Weak(this);
	Request->OnProcessRequestComplete().BindLambda([Weak, Log, Shot](FHttpRequestPtr, FHttpResponsePtr Response, bool bOk)
	{
		UGildwerkReportSubsystem* Self = Weak.Get();
		if (!Self) return;
		const int32 Code = bOk && Response.IsValid() ? Response->GetResponseCode() : 0;
		const TSharedPtr<FJsonObject> Json = Code ? FromJson(Response->GetContentAsString()) : nullptr;
		if (Code == 401 || Code == 403)
		{
			// Key revoked, account disabled or no right for the bugs page: link again.
			Self->ApiKey.Empty();
			Self->SaveKey();
			Self->ShowPanel();
			Self->SetStatus(TEXT("Die Verbindung zum Portal ist nicht mehr gültig. Bitte neu verbinden."), false);
			return;
		}
		if (Code != 200 || !Json.IsValid() || !Json->HasField(TEXT("id")))
		{
			FString Why = Code ? FString::Printf(TEXT("Fehler vom Portal (%d)."), Code) : FString(TEXT("Portal nicht erreichbar."));
			if (Json.IsValid() && Json->HasField(TEXT("error"))) Why = Json->GetStringField(TEXT("error"));
			Self->SetStatus(Why + TEXT(" Du kannst es nochmals versuchen."), false);
			return;
		}
		const int32 Id = Json->GetIntegerField(TEXT("id"));
		const bool bIsIdea = Json->HasField(TEXT("idea")) && Json->GetBoolField(TEXT("idea"));
		if (!bIsIdea)
		{
			Self->SendFile(Id, TEXT("bildschirmfoto.png"), TEXT("image/png"), Shot);
			Self->SendFile(Id, TEXT("protokoll.txt"), TEXT("text/plain"), Log);
		}
		Self->SetStatus(FString::Printf(TEXT("Danke! Gemeldet als %s #%d."), bIsIdea ? TEXT("Idee") : TEXT("Bug"), Id), true);
	});
	Request->ProcessRequest();
}

// ---------------------------------------------------------------- Crashes

FString UGildwerkReportSubsystem::MakeCrashSignature(const FString& Error, const TArray<FString>& StackLines, int32 TopLines)
{
	FString Raw = Error;
	for (int32 i = 0; i < FMath::Min(TopLines, StackLines.Num()); ++i) Raw += StackLines[i];
	FString Clean;
	for (const TCHAR Ch : Raw)
	{
		if (!FChar::IsDigit(Ch) && !FChar::IsWhitespace(Ch)) Clean.AppendChar(Ch); // drop addresses, line numbers
	}
	return FMD5::HashAnsiString(*Clean); // 32 chars
}

void UGildwerkReportSubsystem::SendCrashesOfLastRun()
{
	// Unreal writes Saved/Crashes/<folder>/CrashContext.runtime-xml; each folder is reported once.
	const FString Root = FPaths::ProjectSavedDir() / TEXT("Crashes");
	TArray<FString> Folders;
	IFileManager::Get().FindFiles(Folders, *(Root / TEXT("*")), false, true);
	FString Sent;
	GConfig->GetString(Section, TEXT("CrashesSent"), Sent, GGameUserSettingsIni);
	int32 Budget = 3;
	for (const FString& Folder : Folders)
	{
		const FString Dir = Root / Folder;
		const FString Marker = TEXT("|") + Folder + TEXT("|");
		FString Xml;
		if (Budget <= 0 || Sent.Contains(Marker) || !FFileHelper::LoadFileToString(Xml, *(Dir / TEXT("CrashContext.runtime-xml"))))
		{
			continue;
		}
		--Budget;
		const FString Error = Between(Xml, TEXT("<ErrorMessage>"), TEXT("</ErrorMessage>")).Left(600);
		TArray<FString> Stack;
		Between(Xml, TEXT("<CallStack>"), TEXT("</CallStack>")).ParseIntoArrayLines(Stack);
		FString Description = TEXT("**Automatisch gemeldeter Absturz.**\n\n**Fehlermeldung**\n\n") + (Error.IsEmpty() ? TEXT("(keine)") : Error) + TEXT("\n\n**Aufrufliste**\n\n");
		for (int32 i = 0; i < FMath::Min(14, Stack.Num()); ++i) Description += TEXT("- ") + Stack[i].TrimStartAndEnd() + TEXT("\n");

		TSharedRef<FJsonObject> Body = MakeShared<FJsonObject>();
		Body->SetStringField(TEXT("kind"), TEXT("crash"));
		Body->SetStringField(TEXT("title"), Scrub(TEXT("Absturz: ") + (Error.IsEmpty() ? Folder : Error.Replace(TEXT("\n"), TEXT(" ")))).Left(150));
		// Keep <= 3000: the portal rejects longer descriptions when it merges into a known crash.
		Body->SetStringField(TEXT("description"), Scrub(Description).Left(3000));
		Body->SetStringField(TEXT("signature"), MakeCrashSignature(Error, Stack));
		Body->SetStringField(TEXT("system"), SystemText().Left(2000));
		if (!BuildLabel.IsEmpty()) Body->SetStringField(TEXT("build"), BuildLabel.Left(80));
		TArray<FString> Logs;
		IFileManager::Get().FindFiles(Logs, *(Dir / TEXT("*.log")), true, false);
		const TArray<uint8> Log = Logs.Num() ? TailOfLog(Dir / Logs[0], 300 * 1024) : TArray<uint8>();

		TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Request = FHttpModule::Get().CreateRequest();
		Request->SetVerb(TEXT("POST"));
		Request->SetURL(Api(TEXT("game/report")));
		Request->SetHeader(TEXT("Content-Type"), TEXT("application/json; charset=utf-8"));
		Request->SetHeader(TEXT("X-Api-Key"), ApiKey);
		Request->SetContentAsString(ToJson(Body));
		TWeakObjectPtr<UGildwerkReportSubsystem> Weak(this);
		Request->OnProcessRequestComplete().BindLambda([Weak, Log, Marker](FHttpRequestPtr, FHttpResponsePtr Response, bool bOk)
		{
			UGildwerkReportSubsystem* Self = Weak.Get();
			const TSharedPtr<FJsonObject> Json = bOk && Response.IsValid() && Response->GetResponseCode() == 200 ? FromJson(Response->GetContentAsString()) : nullptr;
			if (!Self || !Json.IsValid() || !Json->HasField(TEXT("id"))) return;
			if (!Json->GetBoolField(TEXT("known")))
			{
				Self->SendFile(Json->GetIntegerField(TEXT("id")), TEXT("absturz-protokoll.txt"), TEXT("text/plain"), Log);
			}
			FString Done;
			GConfig->GetString(Section, TEXT("CrashesSent"), Done, GGameUserSettingsIni);
			GConfig->SetString(Section, TEXT("CrashesSent"), *(Done.Right(4000) + Marker), GGameUserSettingsIni);
			GConfig->Flush(false, GGameUserSettingsIni);
		});
		Request->ProcessRequest();
	}
}

// ---------------------------------------------------------------- Helpers

FString UGildwerkReportSubsystem::SystemText() const
{
	FString Out;
	Out += FString::Printf(TEXT("Build: %s\n"), BuildLabel.IsEmpty() ? TEXT("(neuster im Portal)") : *BuildLabel);
	Out += FString::Printf(TEXT("Engine: %s\n"), *FEngineVersion::Current().ToString());
	Out += FString::Printf(TEXT("Betriebssystem: %s\n"), *FPlatformMisc::GetOSVersion());
	Out += FString::Printf(TEXT("Prozessor: %s\n"), *FPlatformMisc::GetCPUBrand());
	Out += FString::Printf(TEXT("Grafikkarte: %s\n"), *FPlatformMisc::GetPrimaryGPUBrand());
	Out += FString::Printf(TEXT("Arbeitsspeicher: %d GB\n"), (int32)FPlatformMemory::GetConstants().TotalPhysicalGB);
	if (GEngine && GEngine->GameViewport)
	{
		FVector2D Size;
		GEngine->GameViewport->GetViewportSize(Size);
		Out += FString::Printf(TEXT("Auflösung: %d x %d\n"), (int32)Size.X, (int32)Size.Y);
	}
	const float Delta = FApp::GetDeltaTime();
	Out += FString::Printf(TEXT("Bilder pro Sekunde: %d\n"), Delta > 0.f ? FMath::RoundToInt(1.f / Delta) : 0);
	if (const UWorld* World = GetGameInstance() ? GetGameInstance()->GetWorld() : nullptr)
	{
		Out += FString::Printf(TEXT("Level: %s\n"), *World->GetMapName());
	}
	return Out;
}

TArray<uint8> UGildwerkReportSubsystem::TailOfLog(const FString& File, int32 MaxBytes) const
{
	TArray<uint8> Bytes;
	if (GLog) GLog->Flush();
	if (TUniquePtr<FArchive> Reader = TUniquePtr<FArchive>(IFileManager::Get().CreateFileReader(*File, FILEREAD_AllowWrite)))
	{
		const int64 Size = Reader->TotalSize();
		const int64 Take = FMath::Min<int64>(Size, MaxBytes);
		Reader->Seek(Size - Take);
		Bytes.SetNumUninitialized((int32)Take);
		Reader->Serialize(Bytes.GetData(), Take);
	}
	if (Bytes.Num() > 0)
	{
		const FUTF8ToTCHAR Text((const ANSICHAR*)Bytes.GetData(), Bytes.Num());
		const FTCHARToUTF8 Utf(*Scrub(FString(Text.Length(), Text.Get())));
		Bytes = TArray<uint8>((const uint8*)Utf.Get(), Utf.Length());
	}
	return Bytes;
}
