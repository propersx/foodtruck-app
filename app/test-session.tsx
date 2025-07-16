import { supabase } from "@/lib/supabase";
import { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

export default function TestSession() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const loadSession = async () => {
      console.log("Loading session...");
      const { data, error } = await supabase.auth.getSession();
      console.log("SESSION DATA:", data);
      if (error) {
        console.error("Error getting session:", error.message);
      }
      setSession(data.session);
      setLoading(false);
    };

    loadSession();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      {session ? (
        <Text style={{ fontSize: 20, color: "green" }}>
          ✅ You are logged in.
        </Text>
      ) : (
        <Text style={{ fontSize: 20, color: "red" }}>
          ❌ You are not logged in.
        </Text>
      )}
    </View>
  );
}
