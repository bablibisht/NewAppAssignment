import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function EmptyState({ message }: { message?: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>No articles</Text>
      {message ? <Text style={styles.msg}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  msg: { fontSize: 14, color: '#555', textAlign: 'center' },
});
