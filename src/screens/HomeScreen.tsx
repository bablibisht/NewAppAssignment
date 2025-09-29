import React from 'react';
import {
  View,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import ArticleItem from '../components/ArticleItem';
import EmptyState from '../components/EmptyState';
import { useArticles } from '../hooks/useArticles';

export default function HomeScreen() {
  //When the screen mounts, it calls custom hook useArticles which has useEffect hook
  //which actually calls loadPage(1)
  const {
    articles,
    loading,
    error,
    hasMore,
    refreshing,
    refresh,
    loadMore,
    reloadFirstPage,
  } = useArticles();

  const renderFooter = () => {
    if (!hasMore) return <View style={{ height: 16 }} />;
    return <ActivityIndicator style={{ marginVertical: 16 }} />;
  };

  return (
    <View style={styles.container}>
      {loading && articles.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={item => item.url}
          renderItem={({ item }) => <ArticleItem item={item} />}
          onEndReachedThreshold={0.4}
          //FlatList automatically calls loadMore when the user scrolls near the bottom.
          onEndReached={loadMore}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} />
          }
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            <EmptyState message={error ?? 'Try pull-to-refresh'} />
          }
          contentContainerStyle={{ flexGrow: 1, paddingVertical: 8 }}
        />
      )}

      {error ? (
        <View style={styles.errorBar}>
          <Text style={styles.errorText} numberOfLines={2}>
            {error}
          </Text>
          <TouchableOpacity onPress={reloadFirstPage}>
            <Text style={styles.retry}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f7' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fee2e2',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#fecaca',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  errorText: { flex: 1, color: '#991b1b', marginRight: 12 },
  retry: { fontWeight: '700', color: '#991b1b' },
});
