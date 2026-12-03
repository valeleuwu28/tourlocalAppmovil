import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import InputField from "../../components/common/InputField";
import {
  DEFAULT_SERVER_URL,
  getApiBaseUrlAsync,
  resetToDefaultIp,
} from "../../config";
import { saveSession } from "../../utils/storage";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [error, setError] = useState("");

  useEffect(() => {
    getApiBaseUrlAsync()
      .then((url) => setServerUrl(url))
      .catch(() => {});
  }, []);

  const handleResetServer = async () => {
    await resetToDefaultIp();
    const url = await getApiBaseUrlAsync();
    setServerUrl(url);
    setError("");
    Alert.alert("Servidor restablecido", `Conectado a ${url}`);
  };

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Por favor, completa todos los campos.");
      return;
    }
    setError("");
    setStatusMessage("Conectando con el servidor...");
    setLoading(true);
    let timeoutId;
    let slowNoticeId;
    let timedOut = false;

    try {
      const controller = new AbortController();
      slowNoticeId = setTimeout(() => {
        setStatusMessage("Despertando servidor en Render, espera un momento...");
      }, 6000);
      timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 90000);

      const baseUrl = await getApiBaseUrlAsync();
      setServerUrl(baseUrl);

      const response = await fetch(`${baseUrl}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        setError("El servidor devolvió una respuesta no válida.");
        return;
      }

      if (response.ok) {
        try {
          const authData = data.data || data;
          const user = authData.user || authData.usuario || authData;
          const token = authData.token || authData.accessToken;
          await saveSession(user, token);
        } catch {
          setError("No se pudo guardar la sesión en este dispositivo.");
          return;
        }
        router.replace("/(tabs)/explore");
      } else {
        setError(data.error || "Correo o contraseña incorrectos.");
      }
    } catch (err) {
      setError(
        timedOut
          ? "El servidor tardó demasiado en responder. Intenta de nuevo en unos segundos."
          : `No se pudo conectar con ${serverUrl}. Verifica tu internet.${err?.message ? ` (${err.message})` : ""}`,
      );
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (slowNoticeId) clearTimeout(slowNoticeId);
      setStatusMessage("");
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#FAF8F5" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>¡Bienvenido de nuevo!</Text>
        <Text style={styles.subtitle}>Inicia sesión para continuar.</Text>

        <InputField
          label="Correo"
          value={email}
          onChangeText={setEmail}
          placeholder="ejemplo@gmail.com"
          keyboardType="email-address"
        />
        <InputField
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          placeholder="********"
          secureTextEntry
        />

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.error}>{error}</Text>
            {serverUrl !== DEFAULT_SERVER_URL ? (
              <Pressable onPress={handleResetServer} style={styles.resetBtn}>
                <Text style={styles.resetBtnText}>
                  Restablecer a Render ({DEFAULT_SERVER_URL})
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {loading && statusMessage ? (
          <Text style={styles.statusText}>{statusMessage}</Text>
        ) : null}

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Cargando..." : "Iniciar Sesión"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push("/signup")}
          style={styles.linkContainer}
        >
          <Text style={styles.linkText}>
            ¿No tienes cuenta? <Text style={styles.linkBold}>Regístrate</Text>
          </Text>
        </Pressable>

        <Text style={styles.serverInfo}>Servidor: {serverUrl}</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FAF8F5",
    padding: 24,
    justifyContent: "center",
  },
  title: { fontSize: 28, fontWeight: "800", color: "#242421", marginBottom: 8 },
  subtitle: { fontSize: 15, color: "#706560", marginBottom: 32 },
  button: {
    backgroundColor: "#0F766E",
    padding: 16,
    borderRadius: 50,
    alignItems: "center",
    marginTop: 16,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  errorBox: {
    marginBottom: 10,
    alignItems: "center",
  },
  error: {
    color: "#800F0F",
    fontSize: 14,
    textAlign: "center",
  },
  resetBtn: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0FDFA",
    borderWidth: 1,
    borderColor: "#0F766E",
  },
  resetBtnText: {
    color: "#0F766E",
    fontSize: 12,
    fontWeight: "700",
  },
  statusText: {
    color: "#0F766E",
    fontSize: 13,
    textAlign: "center",
    marginTop: 4,
    fontWeight: "600",
  },
  linkContainer: { marginTop: 24, alignItems: "center" },
  linkText: { color: "#706560", fontSize: 14 },
  linkBold: { color: "#0F766E", fontWeight: "700" },
  serverInfo: {
    marginTop: 20,
    fontSize: 11,
    color: "#94A3B8",
    textAlign: "center",
  },
});
