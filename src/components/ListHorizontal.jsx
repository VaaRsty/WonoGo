import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import ItemHorizontal from './ItemHorizontal';

// Props data diterima dari ListBlog agar daftar horizontal bisa dirender secara dinamis.
export default function ListHorizontal({
  data, // Props data blog diterima dari ListBlog untuk kartu horizontal.
}) {
  // State bookmark menyimpan id kartu yang sedang ditandai pengguna.
  const [bookmarkIds, setBookmarkIds] = useState([]); // State bookmark untuk menyimpan kartu yang ditandai.

  const toggleBookmark = (id) => {
    setBookmarkIds((currentBookmarks) => {
      if (currentBookmarks.includes(id)) {
        return currentBookmarks.filter((bookmarkId) => bookmarkId !== id);
      }

      return [...currentBookmarks, id];
    });
  };

  return (
    <View style={styles.wrapper}>
      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          // Props item, isBookmarked, dan onPress dikirim ke ItemHorizontal untuk mengelola bookmark.
          <ItemHorizontal
            item={item} // Props item dikirim ke ItemHorizontal.
            isBookmarked={bookmarkIds.includes(item.id)} // Props bookmark dikirim ke ItemHorizontal.
            onPress={() => toggleBookmark(item.id)} // Props aksi tekan dikirim ke ItemHorizontal.
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
  },
  listContent: {
    paddingRight: 16,
    paddingVertical: 2,
  },
  separator: {
    width: 12,
  },
});