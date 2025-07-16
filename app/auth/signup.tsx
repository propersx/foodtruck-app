import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Button, Pressable, Text, TextInput, View } from "react-native";
import { supabase } from "../../lib/supabase";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPass] = useState("");
  const [role, setRole] = useState<"customer" | "host">("customer");
  const router = useRouter();

  const handleSignup = async () => {
    // 1️⃣  create the auth user
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      Alert.alert("Signup error", error.message);
      return;
    }

    // 2️⃣  upsert the profile with role
    const { error: profileErr } = await supabase
      .from("profiles")
      .upsert({ id: data.user!.id, role });

    if (profileErr) {
      Alert.alert("Profile error", profileErr.message);
      return;
    }

    // 3️⃣  send user to their dashboard
    router.replace((role === "host" ? "/owner/dashboard" : "/dashboard") as any);
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>Sign Up</Text>

      {/* Role picker */}
      <View style={{ flexDirection: "row", gap: 12, marginBottom: 16 }}>
        {(["customer", "host"] as const).map((r) => (
          <Pressable
            key={r}
            onPress={() => setRole(r)}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: role === r ? "#007bff" : "#ccc",
              backgroundColor: role === r ? "#007bff" : "transparent",
            }}
          >
            <Text
              style={{
                color: role === r ? "white" : "#333",
                textAlign: "center",
              }}
            >
              {r === "customer" ? "Customer" : "Host"}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        style={{ marginBottom: 12, borderBottomWidth: 1, padding: 8 }}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        style={{ marginBottom: 12, borderBottomWidth: 1, padding: 8 }}
        value={password}
        onChangeText={setPass}
      />

      <Button title="Create Account" onPress={handleSignup} />
    </View>
  );
}
