import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import ItemHorizontal from './ItemHorizontal';

export default function ListHorizontal({
  data,
  bookmarkedIds = [],
  onToggleBookmark = () => {},
}) {
  return (
    <FlatList
      data={data}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      scrollEnabled={true}
      renderItem={({ item }) => (
        <ItemHorizontal
          item={item}
          isBookmarked={bookmarkedIds.includes(item.id)}
          onPress={() => onToggleBookmark(item.id)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  // Konten list dengan padding horizontal untuk spacing yang konsisten.
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  // Separator untuk spacing antar item.
  separator: {
    width: 0,
  },
});
