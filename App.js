import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Button, Text } from 'react-native';
import { supabase } from './lib/supabase';
import AuthScreen from './screens/AuthScreen';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    };

    getSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <View style={{ padding: 24, flex: 1, justifyContent: 'center' }}>
      <Text style={{ fontSize: 20, marginBottom: 16 }}>
        Welcome, {session.user.email}
      </Text>
      <Button title="Log Out" onPress={() => supabase.auth.signOut()} />
    </View>
  );
}
