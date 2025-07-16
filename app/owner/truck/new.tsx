import { supabase } from "@/lib/supabase";
import { Buffer } from "buffer";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

export default function NewTruck() {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [location, setLocation] = useState(""); // NEW LOCATION FIELD
  const [img, setImg] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    if (!res.canceled) {
      setImg(res.assets[0]);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Name required");
      return;
    }

    setSaving(true);

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) {
      console.error("User error:", userError);
      Alert.alert("User error: " + userError.message);
      setSaving(false);
      return;
    }

    const uid = userData.user?.id;
    if (!uid) {
      Alert.alert("You must be logged in to create a truck.");
      setSaving(false);
      return;
    }

    let publicUrl: string | null = null;

    if (img) {
      try {
        const base64 = await FileSystem.readAsStringAsync(img.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const ext = img.uri.split(".").pop() || "jpg";
        const filePath = `${Date.now()}-${Math.floor(Math.random() * 100000)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("truck-images")
          .upload(filePath, Buffer.from(base64, "base64"), {
            contentType: img.mimeType || "image/jpeg",
            upsert: false,
          });

        if (uploadError) {
          console.error("Upload error:", uploadError);
          Alert.alert("Upload error: " + uploadError.message);
          setSaving(false);
          return;
        }

        const { data: publicUrlData } = supabase
          .storage
          .from("truck-images")
          .getPublicUrl(filePath);

        publicUrl = publicUrlData.publicUrl;
      } catch (error) {
        console.error("File read/upload error:", error);
        Alert.alert("Upload error: " + String(error));
        setSaving(false);
        return;
      }
    }

    const { error: insertError } = await supabase.from("trucks").insert({
      owner_id: uid,
      name,
      description: desc,
      location, // SAVE LOCATION
      cover_url: publicUrl,
    });

    setSaving(false);

    if (insertError) {
      console.error("Insert error:", insertError);
      Alert.alert("Insert error: " + insertError.message);
      return;
    }

    Alert.alert("Success", "Truck saved!");
    router.replace("/owner/dashboard");
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 12 }}>Create Truck</Text>

      <TextInput
        placeholder="Truck Name"
        value={name}
        onChangeText={setName}
        style={{
          borderBottomWidth: 1,
          marginBottom: 12,
          paddingVertical: 8,
          paddingHorizontal: 4,
        }}
      />

      <TextInput
        placeholder="Description"
        value={desc}
        onChangeText={setDesc}
        style={{
          borderBottomWidth: 1,
          marginBottom: 12,
          paddingVertical: 8,
          paddingHorizontal: 4,
        }}
      />

      <TextInput
        placeholder="Location / Address"
        value={location}
        onChangeText={setLocation}
        style={{
          borderBottomWidth: 1,
          marginBottom: 12,
          paddingVertical: 8,
          paddingHorizontal: 4,
        }}
      />

      {img && (
        <Image
          source={{ uri: img.uri }}
          style={{ width: "100%", height: 160, borderRadius: 8 }}
        />
      )}

      <Pressable
        onPress={pick}
        style={{
          marginTop: 12,
          marginBottom: 20,
          paddingVertical: 12,
          backgroundColor: "#007bff",
          borderRadius: 6,
        }}
      >
        <Text style={{ color: "white", textAlign: "center" }}>
          {img ? "Change Photo" : "Pick Cover Photo"}
        </Text>
      </Pressable>

      {saving ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <Button title="Save Truck" onPress={handleSave} />
      )}
    </View>
  );
}
