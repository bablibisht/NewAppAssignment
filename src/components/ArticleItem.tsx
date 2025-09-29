import React, { memo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from 'react-native';
import type { Article } from '../types/news';
import dayjs from 'dayjs';

interface Props {
  item: Article;
}

const ArticleItem: React.FC<Props> = ({ item }) => {
  const onPress = () => {
    Linking.openURL(item.url).catch(() => {});
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {item.urlToImage ? (
        <Image source={{ uri: item.urlToImage }} style={styles.image} />
      ) : null}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        {item.description ? (
          <Text style={styles.desc} numberOfLines={3}>
            {item.description}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          <Text style={styles.source}>{item.source?.name ?? 'Unknown'}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.time}>
            {dayjs(item.publishedAt).format('DD MMM, HH:mm')}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default memo(ArticleItem);

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    overflow: 'hidden',
    elevation: 2,
  },
  image: { width: '100%', height: 180, backgroundColor: '#eee' },
  content: { padding: 12 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  desc: { fontSize: 14, color: '#333' },
  metaRow: { flexDirection: 'row', marginTop: 8, alignItems: 'center' },
  source: { fontSize: 12, color: '#666' },
  dot: { marginHorizontal: 6, color: '#666' },
  time: { fontSize: 12, color: '#666' },
});
