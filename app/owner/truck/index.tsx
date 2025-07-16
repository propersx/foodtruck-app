import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function ViewMyTrucks() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [trucks, setTrucks] = useState<any[]>([]);

  useEffect(() => {
    const loadTrucks = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("trucks")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading trucks:", error);
      } else {
        setTrucks(data || []);
      }
      setLoading(false);
    };

    loadTrucks();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (trucks.length === 0) {
    return (
      <View style={styles.center}>
        <Text>No trucks found.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={trucks}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() =>
            router.push({
              pathname: "/owner/truck/menu",
              params: { truckId: item.id },
            })
          }
        >
          {item.cover_url ? (
            <Image
              source={{ uri: item.cover_url }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.image, styles.placeholder]}>
              <Text style={{ color: "#999" }}>No Image</Text>
            </View>
          )}
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.desc}>{item.description}</Text>
          {item.location ? (
            <Text style={styles.location}>📍 {item.location}</Text>
          ) : null}
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    elevation: 2,
  },
  image: {
    width: "100%",
    height: 160,
    borderRadius: 6,
    marginBottom: 8,
  },
  placeholder: {
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
  },
  desc: {
    color: "#555",
    marginTop: 4,
  },
  location: {
    color: "#333",
    marginTop: 4,
    fontStyle: "italic",
  },
});
