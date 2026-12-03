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

export default function SignUpScreen() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [loading, setLoading] = useState(false);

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

  const handleRegister = async () => {
    const cleanNombre = nombre.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanNombre || !cleanEmail || !password) {
      setError("Completa todos los campos obligatorios.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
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
      // Esperar hasta 90s porque Render gratuito tarda ~40-60s en despertar si estaba en reposo
      slowNoticeId = setTimeout(() => {
        setStatusMessage("Despertando servidor en Render, espera un momento...");
      }, 6000);
      timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 90000);

      const baseUrl = await getApiBaseUrlAsync();
      setServerUrl(baseUrl);

      const response = await fetch(`${baseUrl}/api/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          nombre: cleanNombre,
          email: cleanEmail,
          password,
          telefono: "",
          ciudad: "La Paz, Bolivia",
          fechaRegistro: new Date().toLocaleDateString("es-BO"),
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        setError("El servidor devolvió una respuesta no válida.");
        return;
      }

      if (response.ok) {
        Alert.alert(
          "¡Registro exitoso!",
          "Tu cuenta fue creada. Ahora inicia sesión.",
          [{ text: "Iniciar sesión", onPress: () => router.replace("/login") }],
        );
      } else {
        setError(data.error || "Error al registrarse.");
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
        <Text style={styles.title}>Empecemos!</Text>

        <InputField
          label="Nombre completo"
          value={nombre}
          onChangeText={setNombre}
          placeholder="Sofía Martínez"
        />
        <InputField
          label="Correo"
          value={email}
          onChangeText={setEmail}
          placeholder="sofia@gmail.com"
          keyboardType="email-address"
        />
        <InputField
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          placeholder="********"
          secureTextEntry
        />
        <InputField
          label="Confirmar contraseña"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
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
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Registrando..." : "Registrarse"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.back()}
          style={styles.linkContainer}
        >
          <Text style={styles.linkText}>
            ¿Ya tienes cuenta? <Text style={styles.linkBold}>Inicia sesión</Text>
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
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#242421",
    marginBottom: 24,
  },
  button: {
    backgroundColor: "#0F766E",
    padding: 16,
    borderRadius: 50,
    alignItems: "center",
    marginTop: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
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
  linkContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  linkText: {
    fontSize: 14,
    color: "#475569",
  },
  linkBold: {
    color: "#0F766E",
    fontWeight: "700",
  },
  serverInfo: {
    marginTop: 20,
    fontSize: 11,
    color: "#94A3B8",
    textAlign: "center",
  },
});
