import { supabase } from "@/lib/supabase";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function CustomerTruckDetail() {
  const { id } = useLocalSearchParams();
  const [truck, setTruck] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadTruck = async () => {
    if (!id || typeof id !== "string") {
      setTruck(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("trucks")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error loading truck:", error);
      setTruck(null);
    } else {
      setTruck(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTruck();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!truck) {
    return (
      <View style={styles.center}>
        <Text>Truck not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {truck.cover_url ? (
        <Image source={{ uri: truck.cover_url }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={{ color: "#999" }}>No Image</Text>
        </View>
      )}
      <Text style={styles.name}>{truck.name}</Text>
      <Text style={styles.desc}>{truck.description}</Text>
      {truck.location && (
        <Text style={styles.location}>📍 {truck.location}</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  placeholder: {
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 24, fontWeight: "bold", marginBottom: 8 },
  desc: { fontSize: 16, color: "#555" },
  location: { marginTop: 4, fontStyle: "italic", color: "#333" },
});
