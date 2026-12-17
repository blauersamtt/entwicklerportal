// Gildwerk report subsystem for Unreal Engine 5 (engine-generic, no project specifics).
// Sends bug reports and ideas (optionally with a screenshot and the log tail) to a Gildwerk portal,
// links the game to a portal account without typing a key, and reports crashes of the previous run.
//
// Build.cs: PrivateDependencyModuleNames.AddRange(new[] { "HTTP", "Json", "JsonUtilities", "Slate", "SlateCore", "InputCore", "ImageCore" });
//
// Config (Config/DefaultGame.ini):
//   [Gildwerk]
//   PortalUrl="<PORTAL_URL>"        ; quotes required: UE cuts unquoted values at // (e.g. "https://portal.example.com", no trailing /api)
//   BuildLabel=                     ; label of a build in the portal; empty = newest build
//   Hotkey=F8
//   AutoSendCrashes=False           ; only enable with the player's consent
// The API key is stored per player in GameUserSettings.ini, section [Gildwerk], after linking.
// A fixed key can be given for internal test builds with -GildwerkKey=<API_KEY> (never ship a key in config);
// -GildwerkUrl=<PORTAL_URL> overrides PortalUrl. The log tail attached to bugs is the current log file (also with -log= / -abslog=).

#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Containers/Ticker.h"
#include "GildwerkReport.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FGildwerkStatus, const FString&, Message, bool, bOk);

UCLASS()
class UGildwerkReportSubsystem : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	virtual void Deinitialize() override;

	/** Hotkey: take a screenshot, then open the built-in report panel (or the link step if not linked yet). */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void OpenReport();

	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void ClosePanel();

	/** Open the browser on <PortalUrl>/#/verbinden/<code> and poll until the player confirmed there. */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void StartLink();

	UFUNCTION(BlueprintPure, Category = "Gildwerk")
	bool IsLinked() const { return !ApiKey.IsEmpty(); }

	UFUNCTION(BlueprintPure, Category = "Gildwerk")
	FString LinkedName() const { return PlayerName; }

	/** Send a bug (bIdea=false) or an idea. Severity: blocker|hoch|mittel|niedrig. Screenshot/log only attach to bugs. */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void Submit(const FString& Title, const FString& Description, bool bIdea, const FString& Severity = TEXT("mittel"),
		bool bWithShot = true, bool bWithLog = true);

	/** Stable crash signature (<= 80 chars): MD5 of error + top stack lines without digits/whitespace. */
	static FString MakeCrashSignature(const FString& Error, const TArray<FString>& StackLines, int32 TopLines = 3);

	/** Status for your own UI (UMG); the built-in panel shows it too. */
	UPROPERTY(BlueprintAssignable, Category = "Gildwerk")
	FGildwerkStatus OnStatus;

private:
	bool Tick(float DeltaSeconds);
	void OnShot(int32 Width, int32 Height, const TArray<FColor>& Colors);
	void ShowPanel();
	void SetStatus(const FString& Message, bool bOk);
	void PollLink();
	void SendFile(int32 BugId, const FString& Name, const FString& Mime, const TArray<uint8>& Bytes);
	void SendCrashesOfLastRun();
	void SaveKey();
	FString Api(const FString& Path) const;
	FString SystemText() const;
	TArray<uint8> TailOfLog(const FString& File, int32 MaxBytes) const;

	FString PortalUrl;
	FString ApiKey;
	FString PlayerName;
	FString BuildLabel;
	FKey Hotkey;
	bool bAutoSendCrashes = false;

	FString LinkCode;
	double LinkUntil = 0.0;
	double NextPoll = 0.0;
	bool bWaitingForShot = false;
	double ShotDeadline = 0.0;
	TArray<uint8> ShotPng;

	TSharedPtr<class SGildwerkPanel> Panel;
	TSharedPtr<class IInputProcessor> KeyHook;
	FTSTicker::FDelegateHandle TickHandle;
	FDelegateHandle ShotHandle;
};
