import { Calendar, ChevronDown, Clock, Edit2, MapPin, Plus, Trash2 } from "lucide-react-native";
import { useState, useEffect } from "react";
import { FlatList, Modal, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";

import { colors } from "../../assets/theme";
import supabase from "../lib/supabase";

/**
 * ItineraryScreen - Rencana Perjalanan dengan Planning Lengkap
 * Support multiple trips dengan tanggal, waktu kunjung, dan durasi
 */
export default function ItineraryScreen() {
  const isFocused = useIsFocused();
  const [trips, setTrips] = useState([]);
  const [allDestinations, setAllDestinations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [expandedTrip, setExpandedTrip] = useState(null);
  const [showNewTripModal, setShowNewTripModal] = useState(false);
  const [newTripName, setNewTripName] = useState("");
  const [selectedDate, setSelectedDate] = useState("2026-06-15");
  const [showAddDestinationModal, setShowAddDestinationModal] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [showEditDestinationModal, setShowEditDestinationModal] = useState(false);
  const [editingDestination, setEditingDestination] = useState(null);
  const [editingTripId, setEditingTripId] = useState(null);
  const [searchDestination, setSearchDestination] = useState("");
  const [editTime, setEditTime] = useState("06:00");
  const [editDuration, setEditDuration] = useState("60");

  useEffect(() => {
    if (isFocused) {
      loadItineraryData();
    }
  }, [isFocused]);

  const loadItineraryData = async () => {
    try {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Fetch itineraries and junction tables in a single query
      const { data: itinerariesData, error: itineraryError } = await supabase
        .from("itineraries")
        .select(`
          id,
          name,
          start_date,
          end_date,
          itinerary_destinations (
            visit_time,
            duration,
            order_index,
            destinations (
              id,
              title,
              category,
              image,
              description,
              open_time,
              price,
              rating,
              reviews_count,
              total_comments
            )
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (itineraryError) throw itineraryError;

      // Map Supabase nested result into app-friendly trips state structure
      const formattedTrips = (itinerariesData || []).map(trip => {
        const tripDests = (trip.itinerary_destinations || []).map(item => {
          const dest = item.destinations;
          if (!dest) return null;
          return {
            id: String(dest.id),
            title: dest.title,
            name: dest.title, // Render expects dest.name
            category: dest.category,
            image: dest.image,
            description: dest.description,
            openTime: dest.open_time,
            price: dest.price,
            rating: Number(dest.rating),
            reviews: dest.reviews_count,
            totalComments: dest.total_comments,
            visitTime: item.visit_time,
            duration: item.duration,
            order: item.order_index,
          };
        }).filter(Boolean);

        return {
          id: trip.id,
          name: trip.name,
          startDate: trip.start_date,
          endDate: trip.end_date,
          destinations: tripDests,
        };
      });

      setTrips(formattedTrips);
      if (formattedTrips.length > 0 && expandedTrip === null) {
        setExpandedTrip(formattedTrips[0].id);
      }

      // 2. Fetch all destinations for the Search Dropdown
      const { data: destinationsData, error: destError } = await supabase
        .from("destinations")
        .select("*")
        .order("title", { ascending: true });

      if (destError) throw destError;

      const formattedDests = (destinationsData || []).map(item => ({
        id: String(item.id),
        title: item.title,
        category: item.category,
        image: item.image,
        description: item.description,
        openTime: item.open_time,
        price: item.price,
        rating: Number(item.rating),
        reviews: item.reviews_count,
        totalComments: item.total_comments,
      }));

      setAllDestinations(formattedDests);

    } catch (err) {
      console.error("[ItineraryScreen] Error loading itinerary data:", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const createNewTrip = async () => {
    if (!newTripName.trim()) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("itineraries")
        .insert({
          user_id: user.id,
          name: newTripName.trim(),
          start_date: selectedDate,
          end_date: selectedDate,
        })
        .select()
        .single();

      if (error) throw error;

      setNewTripName("");
      setShowNewTripModal(false);
      loadItineraryData();
    } catch (err) {
      console.error("[ItineraryScreen] Error creating trip:", err.message);
      Alert.alert("Error", "Gagal membuat trip: " + err.message);
    }
  };

  const removeFromTrip = async (tripId, destId) => {
    try {
      const { error } = await supabase
        .from("itinerary_destinations")
        .delete()
        .eq("itinerary_id", tripId)
        .eq("destination_id", Number(destId));

      if (error) throw error;

      loadItineraryData();
    } catch (err) {
      console.error("[ItineraryScreen] Error removing destination:", err.message);
      Alert.alert("Error", "Gagal menghapus destinasi dari trip: " + err.message);
    }
  };

  const deleteTrip = async (tripId) => {
    Alert.alert("Hapus Trip", "Apakah Anda yakin ingin menghapus rencana perjalanan ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            const { error } = await supabase
              .from("itineraries")
              .delete()
              .eq("id", tripId);

            if (error) throw error;

            if (expandedTrip === tripId) {
              setExpandedTrip(null);
            }
            loadItineraryData();
          } catch (err) {
            console.error("[ItineraryScreen] Error deleting trip:", err.message);
            Alert.alert("Error", "Gagal menghapus trip: " + err.message);
          }
        }
      }
    ]);
  };

  const addDestinationToTrip = async (destination) => {
    if (!selectedTripId) return;

    try {
      const trip = trips.find((t) => t.id === selectedTripId);
      const newOrder = (trip?.destinations?.length || 0) + 1;

      const { error } = await supabase
        .from("itinerary_destinations")
        .insert({
          itinerary_id: selectedTripId,
          destination_id: Number(destination.id),
          visit_time: editTime,
          duration: parseInt(editDuration) || 60,
          order_index: newOrder,
        });

      if (error) throw error;

      setShowAddDestinationModal(false);
      setSearchDestination("");
      setEditTime("06:00");
      setEditDuration("60");
      loadItineraryData();
    } catch (err) {
      console.error("[ItineraryScreen] Error adding destination to trip:", err.message);
      Alert.alert("Error", "Gagal menambahkan destinasi ke trip: " + err.message);
    }
  };

  const updateDestinationInTrip = async () => {
    if (!editingTripId || !editingDestination) return;

    try {
      const { error } = await supabase
        .from("itinerary_destinations")
        .update({
          visit_time: editTime,
          duration: parseInt(editDuration) || 60,
        })
        .eq("itinerary_id", editingTripId)
        .eq("destination_id", Number(editingDestination.id));

      if (error) throw error;

      setShowEditDestinationModal(false);
      setEditingDestination(null);
      setEditingTripId(null);
      setEditTime("06:00");
      setEditDuration("60");
      loadItineraryData();
    } catch (err) {
      console.error("[ItineraryScreen] Error updating destination in trip:", err.message);
      Alert.alert("Error", "Gagal mengubah rencana kunjung: " + err.message);
    }
  };

  const openEditDestinationModal = (destination, tripId) => {
    setEditingDestination(destination);
    setEditingTripId(tripId);
    setEditTime(destination.visitTime);
    setEditDuration(String(destination.duration));
    setShowEditDestinationModal(true);
  };

  const filteredDestinations = allDestinations.filter((dest) => dest.title.toLowerCase().includes(searchDestination.toLowerCase()));

  const getTotalDuration = (destinations) => {
    return destinations.reduce((sum, dest) => sum + (dest.duration || 0), 0);
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getNextDestinationTime = (index, destinations) => {
    if (index === 0) return destinations[0]?.visitTime || "--:--";
    const prev = destinations[index - 1];
    const prevHour = parseInt(prev.visitTime.split(":")[0]);
    const prevMin = parseInt(prev.visitTime.split(":")[1]);
    const totalMin = prevHour * 60 + prevMin + (prev.duration || 0);
    const nextHour = Math.floor(totalMin / 60);
    const nextMin = totalMin % 60;
    return `${String(nextHour).padStart(2, "0")}:${String(nextMin).padStart(2, "0")}`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.title}>Rencana Perjalanan</Text>
              <Text style={styles.subtitle}>{trips.length} trip direncanakan</Text>
            </View>
            <TouchableOpacity style={styles.addButton} onPress={() => setShowNewTripModal(true)} activeOpacity={0.7}>
              <Plus size={20} color={colors.white} strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Trip List */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Memuat rencana perjalanan...</Text>
          </View>
        ) : (
          <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false} bounces={false}>
            {trips.length > 0 ? (
              <>
                {trips.map((trip) => (
                  <View key={trip.id} style={styles.tripCard}>
                    {/* Trip Header */}
                    <TouchableOpacity style={styles.tripHeader} onPress={() => setExpandedTrip(expandedTrip === trip.id ? null : trip.id)} activeOpacity={0.7}>
                      <View style={styles.tripHeaderLeft}>
                        <View>
                          <Text style={styles.tripName}>{trip.name}</Text>
                          <View style={styles.tripDateRow}>
                            <Calendar size={12} color={colors.textSecondary} />
                            <Text style={styles.tripDate}>{trip.startDate === trip.endDate ? trip.startDate : `${trip.startDate} - ${trip.endDate}`}</Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.tripStats}>
                        <View style={styles.statItem}>
                          <Text style={styles.statNumber}>{trip.destinations.length}</Text>
                          <Text style={styles.statLabel}>tempat</Text>
                        </View>
                        <ChevronDown
                          size={20}
                          color={colors.textSecondary}
                          style={{
                            transform: [
                              {
                                rotate: expandedTrip === trip.id ? "180deg" : "0deg",
                              },
                            ],
                          }}
                        />
                      </View>
                    </TouchableOpacity>

                    {/* Trip Details - Expanded */}
                    {expandedTrip === trip.id && (
                      <View style={styles.tripContent}>
                        {/* Duration Summary */}
                        {trip.destinations.length > 0 && (
                          <View style={styles.durationSummary}>
                            <Clock size={14} color={colors.primary} />
                            <Text style={styles.durationText}>Total: {formatDuration(getTotalDuration(trip.destinations))}</Text>
                          </View>
                        )}

                        {/* Destinations List */}
                        {trip.destinations.length > 0 ? (
                          <View style={styles.destinationsList}>
                            {trip.destinations
                              .sort((a, b) => a.order - b.order)
                              .map((dest, index) => (
                                <View key={dest.id} style={styles.itineraryItem}>
                                  {/* Timeline Connector */}
                                  {index < trip.destinations.length - 1 && <View style={styles.timelineConnector} />}

                                  <View style={styles.itineraryContent}>
                                    {/* Time Badge */}
                                    <View style={styles.timeBadge}>
                                      <Clock size={12} color={colors.primary} />
                                      <Text style={styles.timeText}>{dest.visitTime}</Text>
                                    </View>

                                    {/* Destination Info */}
                                    <TouchableOpacity style={styles.destInfo} activeOpacity={0.7}>
                                      <View style={styles.destNameRow}>
                                        <Text style={styles.destName}>{dest.name}</Text>
                                        <Text style={styles.destDuration}>{formatDuration(dest.duration)}</Text>
                                      </View>
                                      <View style={styles.destLocationRow}>
                                        <MapPin size={12} color={colors.textSecondary} />
                                        <Text style={styles.destLocation}>{dest.location || "Wonosobo, Jawa Tengah"}</Text>
                                      </View>
                                    </TouchableOpacity>

                                    {/* Delete Button */}
                                    <TouchableOpacity onPress={() => removeFromTrip(trip.id, dest.id)} style={styles.deleteBtn} activeOpacity={0.7}>
                                      <Trash2 size={14} color={colors.danger} />
                                    </TouchableOpacity>

                                    {/* Edit Button */}
                                    <TouchableOpacity onPress={() => openEditDestinationModal(dest, trip.id)} style={styles.editBtn} activeOpacity={0.7}>
                                      <Edit2 size={14} color={colors.primary} />
                                    </TouchableOpacity>
                                  </View>
                                </View>
                              ))}
                          </View>
                        ) : (
                          <View style={styles.emptyDestinations}>
                            <Text style={styles.emptyText}>Belum ada destinasi di trip ini</Text>
                            <Text style={styles.emptySubtext}>Tambahkan destinasi untuk melengkapi rencana perjalanan</Text>
                          </View>
                        )}

                        {/* Add Destination Button */}
                        <TouchableOpacity
                          onPress={() => {
                            setSelectedTripId(trip.id);
                            setShowAddDestinationModal(true);
                          }}
                          style={styles.addDestinationBtn}
                          activeOpacity={0.7}
                        >
                          <Plus size={16} color={colors.white} />
                          <Text style={styles.addDestinationBtnText}>Tambah Destinasi</Text>
                        </TouchableOpacity>

                        {/* Delete Trip Button */}
                        <TouchableOpacity onPress={() => deleteTrip(trip.id)} style={styles.deleteTripBtn} activeOpacity={0.7}>
                          <Trash2 size={16} color={colors.danger} />
                          <Text style={styles.deleteTripBtnText}>Hapus Trip</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}
              </>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateTitle}>Belum Ada Rencana</Text>
                <Text style={styles.emptyStateText}>Buat rencana perjalanan baru dan mulai tambahkan destinasi</Text>
              </View>
            )}
            <View style={styles.spacer} />
          </ScrollView>
        )}
      </View>

      {/* Add Destination Modal */}
      <Modal visible={showAddDestinationModal} transparent animationType="slide" onRequestClose={() => setShowAddDestinationModal(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.destinationPickerHeader}>
            <TouchableOpacity onPress={() => setShowAddDestinationModal(false)}>
              <Text style={styles.destinationPickerClose}>Tutup</Text>
            </TouchableOpacity>
            <Text style={styles.destinationPickerTitle}>Pilih Destinasi</Text>
            <View style={{ width: 60 }} />
          </View>

          <TextInput style={styles.destinationSearchInput} placeholder="Cari destinasi..." placeholderTextColor={colors.textSecondary} value={searchDestination} onChangeText={setSearchDestination} />

          <FlatList
            data={filteredDestinations}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.destinationPickerItem}
                onPress={() => {
                  setSearchDestination("");
                  setEditTime("06:00");
                  setEditDuration("60");
                }}
              >
                <View style={styles.destPickerInfo}>
                  <Text style={styles.destPickerName}>{item.title}</Text>
                  <Text style={styles.destPickerCategory}>{item.category}</Text>
                </View>

                <View style={styles.timeInputsRow}>
                  <View style={styles.timeInputGroup}>
                    <Text style={styles.inputLabel}>Waktu</Text>
                    <TextInput style={styles.timeInput} placeholder="06:00" placeholderTextColor={colors.textSecondary} value={editTime} onChangeText={setEditTime} />
                  </View>
                  <View style={styles.timeInputGroup}>
                    <Text style={styles.inputLabel}>Durasi (menit)</Text>
                    <TextInput style={styles.timeInput} placeholder="60" placeholderTextColor={colors.textSecondary} value={editDuration} onChangeText={setEditDuration} keyboardType="numeric" />
                  </View>
                  <TouchableOpacity style={styles.addDestBtn} onPress={() => addDestinationToTrip(item)}>
                    <Plus size={16} color={colors.white} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>

      {/* Edit Destination Modal */}
      <Modal visible={showEditDestinationModal} transparent animationType="fade" onRequestClose={() => setShowEditDestinationModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.editDestModalContent}>
            <Text style={styles.modalTitle}>Edit Destinasi</Text>

            {editingDestination && (
              <>
                <Text style={styles.editDestName}>{editingDestination.title}</Text>

                <View style={styles.editDestInputGroup}>
                  <Text style={styles.inputLabel}>Waktu Kunjung</Text>
                  <TextInput style={styles.modalInput} placeholder="06:00" placeholderTextColor={colors.textSecondary} value={editTime} onChangeText={setEditTime} />
                </View>

                <View style={styles.editDestInputGroup}>
                  <Text style={styles.inputLabel}>Durasi (menit)</Text>
                  <TextInput style={styles.modalInput} placeholder="60" placeholderTextColor={colors.textSecondary} value={editDuration} onChangeText={setEditDuration} keyboardType="numeric" />
                </View>
              </>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonCancel]} onPress={() => setShowEditDestinationModal(false)} activeOpacity={0.7}>
                <Text style={styles.modalButtonCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonCreate]} onPress={updateDestinationInTrip} activeOpacity={0.7}>
                <Text style={styles.modalButtonCreateText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* New Trip Modal */}
      <Modal visible={showNewTripModal} transparent animationType="fade" onRequestClose={() => setShowNewTripModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Buat Rencana Baru</Text>

            <TextInput style={styles.modalInput} placeholder="Nama trip (contoh: Liburan Yogyakarta)" placeholderTextColor={colors.textSecondary} value={newTripName} onChangeText={setNewTripName} />

            <View style={styles.modalDateRow}>
              <Text style={styles.modalLabel}>Tanggal Mulai</Text>
              <Text style={styles.modalDate}>{selectedDate}</Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonCancel]} onPress={() => setShowNewTripModal(false)} activeOpacity={0.7}>
                <Text style={styles.modalButtonCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalButtonCreate]} onPress={createNewTrip} activeOpacity={0.7}>
                <Text style={styles.modalButtonCreateText}>Buat</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tripCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    overflow: "hidden",
  },
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tripHeaderLeft: {
    flex: 1,
  },
  tripName: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 4,
  },
  tripDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  tripDate: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  tripStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
  statLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
  },
  tripContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  durationSummary: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bgLight,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
    gap: 6,
  },
  durationText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  destinationsList: {
    marginBottom: 12,
  },
  itineraryItem: {
    flexDirection: "row",
    marginBottom: 12,
  },
  timelineConnector: {
    width: 2,
    height: 60,
    backgroundColor: colors.primary,
    position: "absolute",
    left: 16,
    top: 32,
  },
  itineraryContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
    minWidth: 60,
  },
  timeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.white,
  },
  destInfo: {
    flex: 1,
    backgroundColor: colors.bgLight,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  destNameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  destName: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textPrimary,
    flex: 1,
  },
  destDuration: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.primary,
    marginLeft: 4,
  },
  destLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  destLocation: {
    fontSize: 10,
    color: colors.textSecondary,
    flex: 1,
  },
  deleteBtn: {
    padding: 6,
  },
  editBtn: {
    padding: 6,
    marginLeft: 4,
  },
  addDestinationBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
    marginBottom: 12,
  },
  addDestinationBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.white,
  },
  emptyDestinations: {
    alignItems: "center",
    paddingVertical: 20,
    backgroundColor: colors.bgLight,
    borderRadius: 8,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  deleteTripBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 6,
  },
  deleteTripBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.danger,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  emptyStateTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  emptyStateText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  spacer: {
    height: 20,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    width: "85%",
    elevation: 5,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.textPrimary,
    marginBottom: 16,
  },
  modalDateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.bgLight,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  modalDate: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  modalButtonCancel: {
    backgroundColor: colors.bgLight,
  },
  modalButtonCancelText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  modalButtonCreate: {
    backgroundColor: colors.primary,
  },
  modalButtonCreateText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.white,
  },
  // Destination Picker Styles
  modalContainer: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  destinationPickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  destinationPickerTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  destinationPickerClose: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  destinationSearchInput: {
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    fontSize: 13,
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  destinationPickerItem: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginVertical: 6,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  destPickerInfo: {
    marginBottom: 10,
  },
  destPickerName: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 2,
  },
  destPickerCategory: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  timeInputsRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-end",
  },
  timeInputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 4,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 12,
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  addDestBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  editDestModalContent: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    width: "85%",
    elevation: 5,
  },
  editDestName: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  editDestInputGroup: {
    marginBottom: 16,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "600",
  },
});
