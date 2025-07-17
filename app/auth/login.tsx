import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPass] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    const { error, data } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    if (!data.session) {
      Alert.alert("Error", "No session returned.");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.session.user.id)
      .single();

    if (profileError) {
      console.error("Error fetching profile:", profileError);
      Alert.alert("Error fetching user profile.");
      return;
    }

    if (profile?.role === "host") {
      router.replace("/owner/dashboard");
    } else {
      router.replace("/customer/dashboard" as any);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>Log In</Text>
      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        style={{
          marginBottom: 12,
          borderBottomWidth: 1,
          padding: 8,
        }}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPass}
        style={{
          marginBottom: 12,
          borderBottomWidth: 1,
          padding: 8,
        }}
      />
      <Button title="Log In" onPress={handleLogin} />
    </View>
  );
}
