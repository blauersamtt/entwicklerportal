// Gildwerk telemetry for Unreal Engine 5: measures play time per session and reports it to a Gildwerk portal.
// start when the game instance starts, a heartbeat every minute, end on shutdown, and - at the next start - a crash
// if the last session did not end cleanly (marker file in Saved/Gildwerk/).
// Time is measured with the wall clock (FPlatformTime::Seconds), independent of frame rate, time dilation and ticker rate.
// Pause (SetPaused or a paused world) and an inactive window count as open, not as played. Loading screens count normally;
// gaps longer than 5 minutes (standby, debugger) are not counted.
// Without network the reports wait in memory and in Saved/Gildwerk/queue.jsonl and are sent in order later. On quit the end
// report is saved there first, then sent; if the portal is not reachable it follows at the next start.
//
// Config/DefaultGame.ini (same section as GildwerkReport):
//   [Gildwerk]
//   PortalUrl="<PORTAL_URL>"        ; quotes required: UE cuts unquoted values at // (e.g. "https://portal.example.com", no trailing /api)
//   BuildLabel=0.4.2-test           ; build label as in the portal
//   Project=                        ; project in the portal (empty = the project the key belongs to)
//   TelemetryDefault=True           ; default of the privacy switch
//   TestRun=False                   ; trial runs are not counted in the statistics
// Version: Project Settings > Description > Project Version (GeneralProjectSettings ProjectVersion), not the engine version.
// Key: the one GildwerkReport stored when the player linked the game (GameUserSettings.ini [Gildwerk] Key); for internal
// test builds -GildwerkKey=<GAME_KEY> with the restricted GAME key of the project. Never ship any other key.
// Without a key nothing is sent and nothing is queued on disk; reports of the running session wait in memory until the
// player links the game (F8).
// Every session report carries "started" (UTC start time) and every event an "id": a session delivered later from the
// queue keeps its real date, and an event sent twice (e.g. after a timeout) is counted once.
// Privacy: SetTelemetryEnabled(false) (Blueprint or C++) sends nothing more and deletes the queue; true starts a new session.
// Build.cs: PrivateDependencyModuleNames.AddRange(new[] { "HTTP", "Json", "JsonUtilities", "Slate", "SlateCore" });
//   (with GildwerkReport additionally "InputCore", "ImageCore"; see GildwerkExample.Build.cs.txt)
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Containers/Ticker.h"
#include "GildwerkTelemetry.generated.h"

/** One report waiting to be sent (path below /api/ and JSON body). */
struct FGildwerkTelemetryItem
{
	int32 Id = 0;
	FString Path;
	FString Json;
};

UCLASS()
class UGildwerkTelemetrySubsystem : public UGameInstanceSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& Collection) override;
	virtual void Deinitialize() override;

	/** Count a finished match (shown per session). */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void MatchDone() { Matches++; }

	/** Count an error (e.g. from your own error handling). */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void ErrorHappened() { Errors++; }

	/** Optional counter, e.g. level_start or boss_defeated (letters, digits, _ . : - up to 40 characters). */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void ReportEvent(const FString& Name, float Value = 1.f);

	/** Privacy switch of the player. Off = nothing more is sent, the queue is deleted. On = a new session starts. Stored in GameUserSettings.ini. */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void SetTelemetryEnabled(bool bOn);

	UFUNCTION(BlueprintPure, Category = "Gildwerk")
	bool IsTelemetryEnabled() const;

	/** Pause menu: time counts as open, not as played. A paused world (SetGamePaused) is detected by itself. */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void SetPaused(bool bInPaused) { bPaused = bInPaused; }

	/** Seconds played / open in the current session (for your own display or tests). */
	UFUNCTION(BlueprintPure, Category = "Gildwerk")
	int32 GetPlayedSeconds() const { return (int32)Played; }

	UFUNCTION(BlueprintPure, Category = "Gildwerk")
	int32 GetOpenSeconds() const { return (int32)Opened; }

private:
	bool Tick(float DeltaTime);
	void Advance();
	void StartSession();
	FString Body(const FString& State) const;
	FString Key() const;
	void Send(const FString& Path, const FString& Json);
	void Pump();
	void StartRequest(const FGildwerkTelemetryItem& Item);
	void OnDone(int32 ItemId, bool bRetry);
	void LoadQueue();
	void SaveQueue() const;
	void WriteMarker() const;
	FString Dir() const;

	FString PortalUrl, BuildLabel, Project, Session, Version;
	FString StartedUtc;   // wall clock of the session start (UTC, ISO 8601): reports sent later keep their real date
	bool bTelemetryDefault = true, bTestRun = false, bPaused = false;
	bool bInFlight = false, bShutdown = false, bShutdownFailed = false, bFinished = false;
	double Played = 0, Opened = 0, NextBeat = 60, LastClock = 0, RetryAt = 0;
	int32 Errors = 0, Matches = 0, NextItemId = 1;
	float BeatSeconds = 60.f;
	TArray<FGildwerkTelemetryItem> Outbox;
	FTSTicker::FDelegateHandle TickHandle;
};
