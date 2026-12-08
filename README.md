# OTC Signal AI — Android source project (v1.0)

This is a newly recreated Android Studio project based on the available project notes. It is an experimental screen-image analyzer, not a broker-connected trading bot.

## Included
- Android MediaProjection permission flow and foreground screen-capture service.
- Approximate red/green candle-like pixel grouping for the visible screen.
- Approximate RSI(14), EMA(9/21/50), MACD-style momentum comparison, recent candle momentum and rough support/resistance proximity filters.
- CALL CANDIDATE / PUT CANDIDATE / WAIT labels with a rule score.
- Manual start/stop; no automatic order placement, no Quotex login, no click automation.

## Important limitations
- Pixel-based candle extraction is experimental and layout-dependent. It does not read Quotex OHLC data or server time.
- The current algorithm is a prototype and needs calibration against the exact Quotex screen layout. It may return WAIT or misread candles.
- The displayed rule score is not a probability, accuracy estimate, or promise of profit.
- No win-rate dashboard or daily loss tracker is implemented in this starter build. Those require validated signal/outcome storage and testing before being meaningful.
- Use demo mode only. Never treat a candidate as a trading instruction.

## Build
1. Open this folder in Android Studio (Giraffe or newer recommended).
2. Install Android SDK Platform 35 and a compatible JDK (17).
3. Allow Gradle sync; internet is needed to download Gradle plugins/dependencies.
4. Build > Build Bundle(s) / APK(s) > Build APK(s).
5. Install `app/build/outputs/apk/debug/app-debug.apk` and grant screen-capture permission.

No APK is included because this environment does not have an Android SDK/Gradle build environment. The source project has not yet been compiled or device-tested.
