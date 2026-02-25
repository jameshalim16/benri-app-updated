import React, { useRef, useEffect, useCallback } from "react";
import { StyleSheet, View, Dimensions } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const PLAYER_HEIGHT = Math.round(SCREEN_WIDTH * (9 / 16));

interface Props {
  videoId: string;
  onTimeUpdate: (currentTime: number) => void;
  onReady?: () => void;
}

export default function VideoPlayer({ videoId, onTimeUpdate, onReady }: Props) {
  const webViewRef = useRef<WebView>(null);

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #000; overflow: hidden; }
    #player { width: 100%; height: 100vh; }
  </style>
</head>
<body>
  <div id="player"></div>
  <script>
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    var firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    var player;
    var timeInterval;

    function onYouTubeIframeAPIReady() {
      player = new YT.Player('player', {
        height: '100%',
        width: '100%',
        videoId: '${videoId}',
        playerVars: {
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          controls: 1,
        },
        events: {
          onReady: onPlayerReady,
          onStateChange: onPlayerStateChange,
        }
      });
    }

    function onPlayerReady(event) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));
      startPolling();
    }

    function onPlayerStateChange(event) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'stateChange',
        state: event.data
      }));
      if (event.data === YT.PlayerState.PLAYING) {
        startPolling();
      } else {
        stopPolling();
        // Still send one final time update when paused
        if (player && player.getCurrentTime) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'timeUpdate',
            currentTime: player.getCurrentTime()
          }));
        }
      }
    }

    function startPolling() {
      stopPolling();
      timeInterval = setInterval(function() {
        if (player && player.getCurrentTime) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'timeUpdate',
            currentTime: player.getCurrentTime()
          }));
        }
      }, 500);
    }

    function stopPolling() {
      if (timeInterval) {
        clearInterval(timeInterval);
        timeInterval = null;
      }
    }
  </script>
</body>
</html>
  `;

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const msg = JSON.parse(event.nativeEvent.data);
        if (msg.type === "timeUpdate") {
          onTimeUpdate(msg.currentTime as number);
        } else if (msg.type === "ready" && onReady) {
          onReady();
        }
      } catch {
        // ignore parse errors
      }
    },
    [onTimeUpdate, onReady]
  );

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        style={styles.webview}
        source={{ html }}
        onMessage={handleMessage}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        originWhitelist={["*"]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: PLAYER_HEIGHT,
    backgroundColor: "#000",
  },
  webview: {
    flex: 1,
    backgroundColor: "#000",
  },
});
