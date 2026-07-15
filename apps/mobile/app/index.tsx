import { useEffect, useRef, useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { AudioManager, AudioRecorder } from "react-native-audio-api";

import { APP_NAME } from "../config/brand";

export default function HumSpikeScreen() {
  const recorderRef = useRef<AudioRecorder | null>(null);
  const startedAtRef = useRef(0);
  const [isRecording, setIsRecording] = useState(false);
  const [measurement, setMeasurement] = useState(
    "Ready for the 16 kHz mono capture probe.",
  );

  useEffect(() => {
    return () => {
      const recorder = recorderRef.current;
      if (!recorder) return;
      recorder.clearOnAudioReady();
      recorder.clearOnError();
      if (recorder.isRecording()) void recorder.stop();
    };
  }, []);

  async function startCapture() {
    const permission = await AudioManager.requestRecordingPermissions();
    if (permission !== "Granted") {
      setMeasurement("Microphone permission is required.");
      return;
    }

    const recorder = new AudioRecorder();
    recorderRef.current = recorder;
    startedAtRef.current = Date.now();

    recorder.onError(({ message }) => {
      setMeasurement(`Capture error: ${message}`);
      setIsRecording(false);
    });
    recorder.onAudioReady(
      { sampleRate: 16_000, bufferLength: 512, channelCount: 1 },
      ({ buffer, numFrames, when }) => {
        const callbackAgeMs = Math.max(
          0,
          Date.now() - startedAtRef.current - when * 1_000,
        );
        setMeasurement(
          `${buffer.sampleRate} Hz · ${buffer.numberOfChannels} ch · ${numFrames} frames · ${callbackAgeMs.toFixed(1)} ms callback age`,
        );
      },
    );

    const result = await recorder.start();
    if (result.status === "error") {
      recorder.clearOnAudioReady();
      recorder.clearOnError();
      recorderRef.current = null;
      setMeasurement(`Could not start capture: ${result.message}`);
      return;
    }

    setIsRecording(true);
  }

  async function stopCapture() {
    const recorder = recorderRef.current;
    if (!recorder) return;
    await recorder.stop();
    recorder.clearOnAudioReady();
    recorder.clearOnError();
    recorderRef.current = null;
    setIsRecording(false);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View
        style={styles.roll}
        accessibilityLabel="Live note roll placeholder"
      />
      <Text style={styles.title}>{APP_NAME}</Text>
      <Text style={styles.measurement}>{measurement}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={isRecording ? stopCapture : startCapture}
        style={styles.recordButton}
      >
        <Text style={styles.recordLabel}>
          {isRecording ? "Stop" : "Record"}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    padding: 32,
    backgroundColor: "#f5f5f5",
  },
  roll: {
    width: "100%",
    flex: 1,
    marginVertical: 48,
    borderWidth: 1,
    borderColor: "#bdbdbd",
    backgroundColor: "#ffffff",
  },
  title: {
    fontSize: 20,
    color: "#212121",
  },
  measurement: {
    marginVertical: 16,
    color: "#616161",
    textAlign: "center",
  },
  recordButton: {
    minWidth: 160,
    alignItems: "center",
    padding: 16,
    borderRadius: 999,
    backgroundColor: "#212121",
  },
  recordLabel: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
});
