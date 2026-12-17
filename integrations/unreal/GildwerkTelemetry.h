// Gildwerk telemetry for Unreal Engine 5: measures play time per session and reports it to a Gildwerk portal.
// start when the game instance starts, a heartbeat every minute, end on shutdown, and - at the next start - a crash
// if the last session did not end cleanly (marker file in Saved/). Without network the reports wait in Saved/Gildwerk/queue.jsonl.
//
// Config/DefaultGame.ini (same section as GildwerkReport):
//   [Gildwerk]
//   PortalUrl=<PORTAL_URL>          ; e.g. https://portal.example.com (no trailing /api)
//   BuildLabel=0.4.2-test           ; build label as in the portal
//   Project=                        ; project in the portal (empty = the project the key belongs to)
//   TelemetryDefault=True           ; default of the privacy switch
//   TestRun=False                   ; trial runs are not counted in the statistics
// Key: the one GildwerkReport stored when the player linked the game (GameUserSettings.ini [Gildwerk] Key); for internal
// test builds -GildwerkKey=<GAME_KEY> with the restricted GAME key of the project. Never ship any other key.
// Privacy: SetTelemetryEnabled(false) (Blueprint or C++) sends nothing and deletes the queue.
// Build.cs needs the modules HTTP, Json, JsonUtilities.
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Containers/Ticker.h"
#include "GildwerkTelemetry.generated.h"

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

	/** Privacy switch of the player. Off = nothing is sent, the queue is deleted. Stored in GameUserSettings.ini. */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void SetTelemetryEnabled(bool bOn);

	UFUNCTION(BlueprintPure, Category = "Gildwerk")
	bool IsTelemetryEnabled() const;

	/** Pause menu: time counts as open, not as played. */
	UFUNCTION(BlueprintCallable, Category = "Gildwerk")
	void SetPaused(bool bInPaused) { bPaused = bInPaused; }

private:
	bool Tick(float DeltaTime);
	FString Body(const FString& State) const;
	FString Key() const;
	void Send(const FString& Path, const FString& Json);
	void Enqueue(const FString& Path, const FString& Json);
	void Flush();
	void WriteMarker() const;
	FString Dir() const;

	FString PortalUrl, BuildLabel, Project, Session;
	bool bTelemetryDefault = true, bTestRun = false, bPaused = false, bFlushing = false;
	double Played = 0, Opened = 0, NextBeat = 60;
	int32 Errors = 0, Matches = 0;
	float BeatSeconds = 60.f;
	FTSTicker::FDelegateHandle TickHandle;
};
