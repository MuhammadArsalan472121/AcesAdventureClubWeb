import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { useNavigation } from '@react-navigation/native';
import { useData, resolveAsset, ASSET_MAP } from '../context/DataContext';
import { pickImageFromDevice, uploadImageToFirebaseStorage } from '../utils/imageUpload';
import Ionicons from '@expo/vector-icons/Ionicons';

const PRESET_IMAGES = [
  { key: 'hunza.jpg', label: 'Hunza Valley' },
  { key: 'fairy.jpg', label: 'Fairy Meadows' },
  { key: 'skardu.jpg', label: 'Skardu Lake' },
  { key: 'naran.jpg', label: 'Naran Valley' },
  { key: 'nature.jpg', label: 'Swat Nature' },
  { key: 'featured1.jpg', label: 'K2 Base Camp' },
  { key: 'hiking.jpg', label: 'High Hike' },
  { key: 'camping.jpg', label: 'Wilderness Camp' },
  { key: 'trekking.jpg', label: 'Alpine Trek' },
];

export default function ManageTripsScreen() {
  const navigation = useNavigation<any>();
  const {
    trips,
    addTrip,
    updateTrip,
    deleteTrip,
    tripsLoading,
    tripCategories = [],
    tripBadges = [],
    addTripCategory,
    deleteTripCategory,
    addTripBadge,
    deleteTripBadge,
  } = useData() as any;

  const DEFAULT_CATEGORIES = [
    'Hiking',
    'Camping',
    'Trekking',
    'Nature Trails',
    'Mountaineering',
    'Road Trip',
  ];

  const DEFAULT_BADGES = [
    'Featured',
    'Popular',
    'Recommended',
    'Elite',
    'Trending',
  ];

  const activeCategories = Array.isArray(tripCategories) && tripCategories.length > 0 ? tripCategories : DEFAULT_CATEGORIES;
  const activeBadges = Array.isArray(tripBadges) && tripBadges.length > 0 ? tripBadges : DEFAULT_BADGES;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortByDays, setSortByDays] = useState<'ASC' | 'DESC'>('ASC');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);

  // Dropdown states for Add / Edit Modal
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [badgeDropdownOpen, setBadgeDropdownOpen] = useState(false);
  const [busesDropdownOpen, setBusesDropdownOpen] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [newBadgeInput, setNewBadgeInput] = useState('');

  // Standalone Presets Manager Modal state
  const [managePresetsModalVisible, setManagePresetsModalVisible] = useState(false);
  const [standaloneCategoryInput, setStandaloneCategoryInput] = useState('');
  const [standaloneBadgeInput, setStandaloneBadgeInput] = useState('');

  const ADDITIONAL_SERVICES_OPTIONS = [
    'Photography',
    'Tour Guide',
    'Music',
    'Luxury Transport',
    'First Aid Kit',
    'Breakfast',
    'Lunch',
    'Dinner',
    'Entry Tickets',
    'Fun Rides Tickets',
  ];

  const BUS_OPTIONS = ['1', '2'];

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    duration: '5 Days',
    difficulty: 'Easy',
    price: 'PKR 40,000',
    badge: 'Featured',
    category: 'Hiking',
    status: 'UPCOMING',
    members: '20',
    description: '',
    aboutText: '',
    fitnessLevel: 'Moderate',
    groupSize: '15 Max',
    tripStartDate: '',
    tripEndDate: '',
    numberOfBuses: '1',
    additionalServices: [] as string[],
    imageKey: 'hunza.jpg',
    aboutImageKey: 'aboutTrip.jpg',
    captureMoment1: '',
    captureMoment2: '',
    captureMoment3: '',
    itineraryDays: [] as any[],
  });

  const [uploadingImageField, setUploadingImageField] = useState<string | null>(null);

  const handlePickAndUploadTripImage = async (fieldKey: string) => {
    try {
      setUploadingImageField(fieldKey);
      const res = await pickImageFromDevice({ maxDimension: 1200, quality: 75 });
      if (res && res.dataUrl) {
        // Immediate preview so user sees the image right away
        setFormData((prev: any) => ({
          ...prev,
          [fieldKey]: res.dataUrl,
        }));

        // Background / fast attempt to upload to Firebase Storage
        uploadImageToFirebaseStorage(res.dataUrl, 'trip_images')
          .then((downloadUrl) => {
            if (downloadUrl && downloadUrl.startsWith('http')) {
              setFormData((prev: any) => ({
                ...prev,
                [fieldKey]: downloadUrl,
              }));
            }
          })
          .catch((err) => {
            console.log('Firebase storage upload skipped, preserved dataUrl:', err?.message);
          });
      }
    } catch (err) {
      console.warn('Error picking image for trip:', err);
    } finally {
      setUploadingImageField(null);
    }
  };

  const handleOpenAddModal = () => {
    setEditingTripId(null);
    setCategoryDropdownOpen(false);
    setBadgeDropdownOpen(false);
    setBusesDropdownOpen(false);
    setNewCategoryInput('');
    setNewBadgeInput('');
    setFormData({
      title: '',
      location: 'Northern Areas, Pakistan',
      duration: '1 Day',
      difficulty: 'Moderate',
      price: 'PKR 4,000',
      badge: activeBadges[0] || 'Featured',
      category: activeCategories[0] || 'Hiking',
      status: 'UPCOMING',
      members: '20',
      description: 'Experience scenic mountain views and guided nature expeditions with ACES Adventure Club.',
      aboutText: 'An incredible mountain expedition through pristine valleys and ancient trails.',
      fitnessLevel: 'Moderate',
      groupSize: '15 Max',
      tripStartDate: '',
      tripEndDate: '',
      numberOfBuses: '1',
      additionalServices: [] as string[],
      imageKey: 'hunza.jpg',
      aboutImageKey: 'aboutTrip.jpg',
      captureMoment1: '',
      captureMoment2: '',
      captureMoment3: '',
      itineraryDays: [
        {
          dayNumber: 1,
          dayLabel: 'Day 1',
          departureTime: '6:00 AM',
          returnTime: '8:00 PM',
          destinations: [
            { name: 'Ayubia', desc: 'Scenic mountain stop and nature walks', time: '8:30 AM', aboutSpot: 'Chairlift • Pine Trails • 8,000 ft' },
            { name: 'Ayubia Tunnel', desc: 'Historic mountain tunnel walkthrough', time: '10:00 AM', aboutSpot: 'Historic 1891 Tunnel • Photo Walk' },
            { name: 'Pipeline Track', desc: 'Serene pine forest nature trek', time: '11:30 AM', aboutSpot: '4 km Pine Nature Trail • Moderate Trek' },
            { name: 'Dunga Gali', desc: 'Panoramic valley vistas and fresh air', time: '1:30 PM', aboutSpot: 'Pine Valley Views • Refreshment Stop' },
            { name: 'Nathia Gali', desc: 'Vibrant local bazaar and viewpoints', time: '3:30 PM', aboutSpot: 'Local Bazaar & Viewpoints' },
            { name: 'Wonderland Park', desc: 'Fun activities, entertainment, and evening gathering', time: '5:30 PM', aboutSpot: 'Outdoor Activities & Bonfire' },
          ],
        },
      ],
    });
    setModalVisible(true);
  };

  const handleOpenEditModal = (trip: any) => {
    setEditingTripId(trip.id);
    setCategoryDropdownOpen(false);
    setBadgeDropdownOpen(false);
    setBusesDropdownOpen(false);
    setNewCategoryInput('');
    setNewBadgeInput('');

    // Prepopulate itineraryDays if available, otherwise construct from trip.itinerary
    let initialDays: any[] = [];
    if (Array.isArray(trip.itineraryDays) && trip.itineraryDays.length > 0) {
      initialDays = JSON.parse(JSON.stringify(trip.itineraryDays));
    } else if (Array.isArray(trip.itinerary) && trip.itinerary.length > 0) {
      initialDays = [
        {
          dayNumber: 1,
          dayLabel: 'Day 1',
          departureTime: '6:00 AM',
          returnTime: '8:00 PM',
          destinations: trip.itinerary.map((item: any) => ({
            name: item.title || item.name || '',
            desc: item.desc || item.description || '',
            time: item.time || '',
            aboutSpot: item.aboutSpot || item.about || '',
          })),
        },
      ];
    } else {
      initialDays = [
        {
          dayNumber: 1,
          dayLabel: 'Day 1',
          departureTime: '6:00 AM',
          returnTime: '8:00 PM',
          destinations: [
            { name: 'Ayubia', desc: 'Scenic mountain stop', time: '8:30 AM' },
            { name: 'Ayubia Tunnel', desc: 'Historic mountain tunnel', time: '10:00 AM' },
            { name: 'Pipeline Track', desc: 'Serene pine forest trek', time: '11:30 AM' },
            { name: 'Dunga Gali', desc: 'Panoramic valley views', time: '1:30 PM' },
            { name: 'Nathia Gali', desc: 'Vibrant local bazaar', time: '3:30 PM' },
            { name: 'Wonderland Park', desc: 'Fun activities & gathering', time: '5:30 PM' },
          ],
        },
      ];
    }

    setFormData({
      title: trip.title || '',
      location: trip.location || '',
      duration: trip.duration || `${initialDays.length} ${initialDays.length === 1 ? 'Day' : 'Days'}`,
      difficulty: trip.difficulty || 'Easy',
      price: trip.price || 'PKR 40,000',
      badge: trip.badge || '',
      category: trip.category || activeCategories[0] || 'Hiking',
      status: trip.status || 'UPCOMING',
      members: trip.members ? trip.members.toString() : '20',
      description: trip.description || '',
      aboutText: trip.aboutText || trip.description || '',
      fitnessLevel: trip.fitnessLevel || trip.difficulty || 'Moderate',
      groupSize: trip.groupSize || (trip.members ? `${trip.members} Max` : '15 Max'),
      tripStartDate: trip.tripStartDate || '',
      tripEndDate: trip.tripEndDate || '',
      numberOfBuses: trip.numberOfBuses || '1',
      additionalServices: Array.isArray(trip.additionalServices) ? trip.additionalServices : [],
      imageKey: trip.imageKey || 'hunza.jpg',
      aboutImageKey: trip.aboutImageKey || trip.imageKey || 'aboutTrip.jpg',
      captureMoment1: trip.captureMoment1 || '',
      captureMoment2: trip.captureMoment2 || '',
      captureMoment3: trip.captureMoment3 || '',
      itineraryDays: initialDays,
    });
    setModalVisible(true);
  };

  const handleSaveTrip = () => {
    if (!formData.title.trim()) {
      alert('Please enter a trip title');
      return;
    }

    let diffColor = '#22C55E';
    if (formData.difficulty === 'Moderate') diffColor = '#F59E0B';
    if (formData.difficulty === 'Hard') diffColor = '#EF4444';

    // Flatten itineraryDays into itinerary array for backward compatibility
    const flatItinerary: any[] = [];
    (formData.itineraryDays || []).forEach((dayPlan: any, dIdx: number) => {
      if (dayPlan.departureTime) {
        flatItinerary.push({
          day: dayPlan.dayLabel || `DAY ${dIdx + 1}`,
          title: `${dayPlan.departureTime} – Departure`,
          desc: `Departure for ${dayPlan.dayLabel || `Day ${dIdx + 1}`} adventure.`,
          time: dayPlan.departureTime,
          imageKey: 'featured1.jpg',
        });
      }
      (dayPlan.destinations || []).forEach((dest: any, destIdx: number) => {
        flatItinerary.push({
          day: `STOP ${destIdx + 1}`,
          title: dest.name || dest.title || `Stop ${destIdx + 1}`,
          desc: dest.desc || dest.description || 'Scheduled destination on trail.',
          time: dest.time || '',
          aboutSpot: dest.aboutSpot || dest.about || '',
          about: dest.aboutSpot || dest.about || '',
        });
      });
      if (dayPlan.returnTime) {
        flatItinerary.push({
          day: 'RETURN',
          title: `${dayPlan.returnTime} – Return`,
          desc: `Return and wrap up of ${dayPlan.dayLabel || `Day ${dIdx + 1}`}.`,
          time: dayPlan.returnTime,
          imageKey: 'featured3.jpg',
        });
      }
    });

    const payload = {
      ...formData,
      difficultyColor: diffColor,
      itinerary: flatItinerary,
      itineraryDays: formData.itineraryDays || [],
    };

    if (editingTripId) {
      updateTrip(editingTripId, payload);
    } else {
      addTrip(payload);
    }
    setModalVisible(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteTrip(id);
    }
  };

  const parseDays = (durationStr: string) => {
    if (!durationStr) return 9999;
    const match = String(durationStr).match(/\d+/);
    return match ? parseInt(match[0], 10) : 9999;
  };

  const filteredTrips = trips
    .filter((trip: any) => {
      const matchesSearch =
        trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trip.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (trip.tripCode && String(trip.tripCode).includes(searchQuery)) ||
        (trip.category && trip.category.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesStatus = statusFilter === 'ALL' || trip.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a: any, b: any) => {
      const daysA = parseDays(a.duration);
      const daysB = parseDays(b.duration);
      return sortByDays === 'ASC' ? daysA - daysB : daysB - daysA;
    });

  return (
    <View style={styles.container}>
      <View style={styles.sidebar}>
        <Sidebar activeScreen="Trips" />
      </View>

      <View style={styles.main}>
        <TopBar />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Consistent Hero Banner */}
          <View style={styles.heroBanner}>
            <View style={styles.heroLeft}>
              <View style={styles.heroBadgeRow}>
                <Text style={styles.heroBadgePill}>🏔️ EXPEDITION PACKAGES & CATALOG</Text>
              </View>
              <Text style={styles.title}>Trips & Expeditions Manager</Text>
              <Text style={styles.subtitle}>
                Add, edit, delete, and control all trip packages displayed across the public website.
              </Text>
            </View>

            <View style={styles.heroActionsRow}>
              <TouchableOpacity
                style={styles.sortDaysBtn}
                onPress={() => setSortByDays(sortByDays === 'ASC' ? 'DESC' : 'ASC')}
              >
                <Text style={styles.sortDaysBtnText}>
                  ⏳ Days: {sortByDays === 'ASC' ? '1 ➔ 2 ➔ 3 (Low to High)' : 'High to Low'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.managePresetsBtn}
                onPress={() => setManagePresetsModalVisible(true)}
              >
                <Text style={styles.managePresetsBtnText}>🏷️ Manage Presets</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.managePresetsBtn}
                onPress={() => navigation.navigate('AdminFeatured')}
              >
                <Text style={styles.managePresetsBtnText}>📢 Featured Ads & Posters</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.addBtn} onPress={handleOpenAddModal}>
                <Text style={styles.addBtnText}>+ ADD NEW TRIP</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Filters & Search Bar */}
          <View style={styles.filterRow}>
            <View style={styles.searchWrapper}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search trips by name, location, or category..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <View style={styles.tabFilters}>
              {['ALL', 'UPCOMING', 'ACTIVE', 'COMPLETED', 'DRAFT'].map((st) => (
                <Pressable
                  key={st}
                  style={[
                    styles.tabBtn,
                    statusFilter === st && styles.activeTabBtn,
                  ]}
                  onPress={() => setStatusFilter(st)}
                >
                  <Text
                    style={[
                      styles.tabBtnText,
                      statusFilter === st && styles.activeTabBtnText,
                    ]}
                  >
                    {st}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Table with Horizontal Scroll */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            style={{ width: '100%' }}
            contentContainerStyle={{ minWidth: 1570 }}
          >
            <View style={[styles.tableContainer, { width: 1570 }]}>
              {/* Table Header */}
              <View style={[styles.tableHeader, { width: 1570 }]}>
                <View style={{ width: 110, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={[styles.th, { textAlign: 'center' }]}>TRIP ID</Text>
                </View>
                <View style={{ width: 280, paddingRight: 14 }}>
                  <Text style={styles.th}>TRIP & COVER</Text>
                </View>
                <View style={{ width: 180, paddingRight: 14 }}>
                  <Text style={styles.th}>LOCATION</Text>
                </View>
                <View style={{ width: 120, paddingRight: 10 }}>
                  <Text style={styles.th}>START DATE</Text>
                </View>
                <View style={{ width: 120, paddingRight: 10 }}>
                  <Text style={styles.th}>END DATE</Text>
                </View>
                <View style={{ width: 120, paddingRight: 10 }}>
                  <Text style={styles.th}>CATEGORY</Text>
                </View>
                <View style={{ width: 110, paddingRight: 10 }}>
                  <Text style={[styles.th, { color: '#0B5CAD' }]}>DURATION</Text>
                </View>
                <View style={{ width: 120, paddingRight: 10 }}>
                  <Text style={styles.th}>DIFFICULTY</Text>
                </View>
                <View style={{ width: 130, paddingRight: 10 }}>
                  <Text style={styles.th}>PRICE (PKR)</Text>
                </View>
                <View style={{ width: 120, paddingRight: 10 }}>
                  <Text style={styles.th}>STATUS</Text>
                </View>
                <View style={{ width: 160, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={[styles.th, { textAlign: 'center' }]}>ACTIONS</Text>
                </View>
              </View>

              {tripsLoading && filteredTrips.length === 0 ? (
                <View style={[styles.emptyState, { paddingVertical: 45, width: 1570 }]}>
                  <ActivityIndicator size="small" color="#0B5CAD" />
                  <Text style={[styles.emptyText, { marginTop: 12, color: '#0B5CAD', fontWeight: '700' }]}>
                    Loading trips from database...
                  </Text>
                </View>
              ) : filteredTrips.length === 0 ? (
                <View style={[styles.emptyState, { width: 1570 }]}>
                  <Text style={styles.emptyText}>No trips found matching your search.</Text>
                </View>
              ) : (
                filteredTrips.map((trip: any) => (
                  <View style={[styles.tableRow, { width: 1570 }]} key={trip.id}>
                    {/* 1. TRIP ID */}
                    <View style={{ width: 110, alignItems: 'center', justifyContent: 'center' }}>
                      <View style={styles.idChip}>
                        <Text style={styles.idChipText}>#{trip.tripCode || String(trip.id).slice(-4)}</Text>
                      </View>
                    </View>

                    {/* 2. TRIP & COVER */}
                    <View style={{ width: 280, flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 14 }}>
                      <Image
                        source={resolveAsset(trip.imageKey, 'hunza.jpg')}
                        style={styles.tripThumb}
                      />
                      <View style={{ flex: 1, minWidth: 0, justifyContent: 'center' }}>
                        <Text style={styles.tripTitleText} numberOfLines={1}>{trip.title}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                          {trip.badge ? (
                            <View style={styles.badgeChip}>
                              <Text style={styles.badgeText}>{trip.badge}</Text>
                            </View>
                          ) : null}
                          <Text style={styles.membersText} numberOfLines={1}>👥 {trip.members || '20'} max</Text>
                        </View>
                      </View>
                    </View>

                    {/* 3. LOCATION */}
                    <View style={{ width: 180, paddingRight: 14, justifyContent: 'center' }}>
                      <Text style={styles.td} numberOfLines={2}>{trip.location}</Text>
                    </View>

                    {/* 4. START DATE */}
                    <View style={{ width: 120, paddingRight: 10, justifyContent: 'center' }}>
                      <Text style={[styles.td, { color: trip.tripStartDate ? '#0F172A' : '#94A3B8' }]} numberOfLines={1}>
                        {trip.tripStartDate || '—'}
                      </Text>
                    </View>

                    {/* 5. END DATE */}
                    <View style={{ width: 120, paddingRight: 10, justifyContent: 'center' }}>
                      <Text style={[styles.td, { color: trip.tripEndDate ? '#0F172A' : '#94A3B8' }]} numberOfLines={1}>
                        {trip.tripEndDate || '—'}
                      </Text>
                    </View>

                    {/* 6. CATEGORY */}
                    <View style={{ width: 120, paddingRight: 10, justifyContent: 'center' }}>
                      <Text style={styles.td} numberOfLines={1}>{trip.category || 'Hiking'}</Text>
                    </View>

                    {/* 7. DURATION */}
                    <View style={{ width: 110, paddingRight: 10, justifyContent: 'center' }}>
                      <Text style={[styles.td, { fontWeight: '700', color: '#0B5CAD' }]} numberOfLines={1}>{trip.duration}</Text>
                    </View>

                    {/* 8. DIFFICULTY */}
                    <View style={{ width: 120, paddingRight: 10, justifyContent: 'center' }}>
                      <View
                        style={[
                          styles.diffBadge,
                          {
                            alignSelf: 'flex-start',
                            backgroundColor:
                              trip.difficulty === 'Easy'
                                ? '#DCFCE7'
                                : trip.difficulty === 'Moderate'
                                ? '#FEF3C7'
                                : '#FEE2E2',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.diffText,
                            {
                              color:
                                trip.difficulty === 'Easy'
                                ? '#16A34A'
                                : trip.difficulty === 'Moderate'
                                ? '#D97706'
                                : '#DC2626',
                            },
                          ]}
                        >
                          {trip.difficulty}
                        </Text>
                      </View>
                    </View>

                    {/* 9. PRICE */}
                    <View style={{ width: 130, paddingRight: 10, justifyContent: 'center' }}>
                      <Text style={[styles.td, { fontWeight: '800', color: '#0B5CAD', fontSize: 14 }]} numberOfLines={1}>
                        {trip.price}
                      </Text>
                    </View>

                    {/* 10. STATUS */}
                    <View style={{ width: 120, paddingRight: 10, justifyContent: 'center' }}>
                      <Text
                        style={[
                          styles.statusTag,
                          { alignSelf: 'flex-start' },
                          trip.status === 'UPCOMING'
                            ? styles.statusUpcoming
                            : trip.status === 'ACTIVE'
                            ? styles.statusActive
                            : trip.status === 'COMPLETED'
                            ? styles.statusCompleted
                            : styles.statusDraft,
                        ]}
                      >
                        {trip.status}
                      </Text>
                    </View>

                    {/* 11. ACTIONS */}
                    <View style={[styles.tdActions, { width: 160, alignItems: 'center', justifyContent: 'center' }]}>
                      <TouchableOpacity
                        style={styles.editActionBtn}
                        onPress={() => handleOpenEditModal(trip)}
                      >
                        <Text style={styles.editActionText}>✏️ Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.deleteActionBtn}
                        onPress={() => handleDelete(trip.id, trip.title)}
                      >
                        <Text style={styles.deleteActionText}>🗑️ Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>
          </ScrollView>
        </ScrollView>
      </View>

      {/* Add / Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingTripId ? 'Edit Trip Package' : 'Create New Trip'}
                </Text>
                <Text style={styles.modalSubTitle}>
                  Fill all details exactly as displayed on the live frontend trip cards & details page.
                </Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 520 }} showsVerticalScrollIndicator={false}>
              <View style={styles.formGrid}>
                {/* Title */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>TRIP TITLE *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. Hunza Explorer, Fairy Meadows Trek"
                    placeholderTextColor="#94A3B8"
                    value={formData.title}
                    onChangeText={(t) => setFormData({ ...formData, title: t })}
                  />
                </View>

                {/* Location */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>LOCATION / REGION *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. Gilgit, Pakistan or Skardu, Pakistan"
                    placeholderTextColor="#94A3B8"
                    value={formData.location}
                    onChangeText={(t) => setFormData({ ...formData, location: t })}
                  />
                </View>

                {/* Duration & Price */}
                <View style={styles.formRow}>
                  <View style={[styles.formGroup, { flex: 1, marginRight: 14 }]}>
                    <Text style={styles.formLabel}>DURATION</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. 5 Days / 7 Days"
                      placeholderTextColor="#94A3B8"
                      value={formData.duration}
                      onChangeText={(t) => setFormData({ ...formData, duration: t })}
                    />
                  </View>

                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.formLabel}>PRICE (FORMATTED PKR)</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. PKR 40,000"
                      placeholderTextColor="#94A3B8"
                      value={formData.price}
                      onChangeText={(t) => setFormData({ ...formData, price: t })}
                    />
                  </View>
                </View>

                {/* Category & Badge Dropdowns */}
                <View style={[styles.formRow, { alignItems: 'flex-start' }]}>
                  {/* Category Dropdown */}
                  <View style={[styles.formGroup, { flex: 1, marginRight: 14 }]}>
                    <View style={styles.formLabelRow}>
                      <Text style={styles.formLabel}>CATEGORY *</Text>
                      <TouchableOpacity
                        onPress={() => {
                          setCategoryDropdownOpen(!categoryDropdownOpen);
                          setBadgeDropdownOpen(false);
                        }}
                        style={styles.miniManageBtn}
                      >
                        <Text style={styles.miniManageBtnText}>
                          {categoryDropdownOpen ? 'Done' : '+ Add / Manage'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.dropdownTrigger,
                        categoryDropdownOpen && styles.dropdownTriggerActive,
                      ]}
                      onPress={() => {
                        setCategoryDropdownOpen(!categoryDropdownOpen);
                        setBadgeDropdownOpen(false);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.dropdownTriggerText,
                          !formData.category && styles.dropdownPlaceholderText,
                        ]}
                      >
                        {formData.category || 'Select Category...'}
                      </Text>
                      <Text style={styles.dropdownChevron}>
                        {categoryDropdownOpen ? '▲' : '▼'}
                      </Text>
                    </TouchableOpacity>

                    {/* Category Dropdown Menu */}
                    {categoryDropdownOpen && (
                      <View style={styles.dropdownMenu}>
                        <Text style={styles.dropdownSectionTitle}>SELECT PRESET CATEGORY</Text>
                        <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled showsVerticalScrollIndicator={true}>
                          {activeCategories.map((cat: string) => {
                            const isSelected = formData.category?.toLowerCase() === cat.toLowerCase();
                            return (
                              <View
                                key={cat}
                                style={[
                                  styles.dropdownItemRow,
                                  isSelected && styles.dropdownItemRowSelected,
                                ]}
                              >
                                <TouchableOpacity
                                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
                                  onPress={() => {
                                    setFormData({ ...formData, category: cat });
                                    setCategoryDropdownOpen(false);
                                  }}
                                >
                                  <Text
                                    style={[
                                      styles.dropdownItemText,
                                      isSelected && styles.dropdownItemTextSelected,
                                    ]}
                                  >
                                    {isSelected ? '✓  ' : '   '}{cat}
                                  </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.deleteOptionBtn}
                                  onPress={() => {
                                    deleteTripCategory(cat);
                                    if (formData.category?.toLowerCase() === cat.toLowerCase()) {
                                      const next = activeCategories.find((c: string) => c.toLowerCase() !== cat.toLowerCase());
                                      setFormData({ ...formData, category: next || '' });
                                    }
                                  }}
                                >
                                  <Text style={styles.deleteOptionBtnText}>✕</Text>
                                </TouchableOpacity>
                              </View>
                            );
                          })}
                        </ScrollView>

                        {/* Add New Category Inline */}
                        <View style={styles.dropdownAddRow}>
                          <TextInput
                            style={styles.dropdownAddInput}
                            placeholder="New category..."
                            placeholderTextColor="#94A3B8"
                            value={newCategoryInput}
                            onChangeText={setNewCategoryInput}
                            onSubmitEditing={() => {
                              if (newCategoryInput.trim()) {
                                addTripCategory(newCategoryInput.trim());
                                setFormData({ ...formData, category: newCategoryInput.trim() });
                                setNewCategoryInput('');
                              }
                            }}
                          />
                          <TouchableOpacity
                            style={styles.dropdownAddBtn}
                            onPress={() => {
                              if (newCategoryInput.trim()) {
                                addTripCategory(newCategoryInput.trim());
                                setFormData({ ...formData, category: newCategoryInput.trim() });
                                setNewCategoryInput('');
                              }
                            }}
                          >
                            <Text style={styles.dropdownAddBtnText}>+ Add</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </View>

                  {/* Badge Tag Dropdown */}
                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <View style={styles.formLabelRow}>
                      <Text style={styles.formLabel}>BADGE TAG</Text>
                      <TouchableOpacity
                        onPress={() => {
                          setBadgeDropdownOpen(!badgeDropdownOpen);
                          setCategoryDropdownOpen(false);
                        }}
                        style={styles.miniManageBtn}
                      >
                        <Text style={styles.miniManageBtnText}>
                          {badgeDropdownOpen ? 'Done' : '+ Add / Manage'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.dropdownTrigger,
                        badgeDropdownOpen && styles.dropdownTriggerActive,
                      ]}
                      onPress={() => {
                        setBadgeDropdownOpen(!badgeDropdownOpen);
                        setCategoryDropdownOpen(false);
                      }}
                      activeOpacity={0.8}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                        {formData.badge ? (
                          <View style={styles.miniBadgePreview}>
                            <Text style={styles.miniBadgePreviewText}>{formData.badge}</Text>
                          </View>
                        ) : (
                          <Text style={styles.dropdownPlaceholderText}>None (No Badge)</Text>
                        )}
                      </View>
                      <Text style={styles.dropdownChevron}>
                        {badgeDropdownOpen ? '▲' : '▼'}
                      </Text>
                    </TouchableOpacity>

                    {/* Badge Dropdown Menu */}
                    {badgeDropdownOpen && (
                      <View style={styles.dropdownMenu}>
                        <Text style={styles.dropdownSectionTitle}>SELECT PRESET BADGE</Text>
                        <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled showsVerticalScrollIndicator={true}>
                          {/* Option: None / Clear Badge */}
                          <TouchableOpacity
                            style={[
                              styles.dropdownItemRow,
                              !formData.badge && styles.dropdownItemRowSelected,
                            ]}
                            onPress={() => {
                              setFormData({ ...formData, badge: '' });
                              setBadgeDropdownOpen(false);
                            }}
                          >
                            <Text
                              style={[
                                styles.dropdownItemText,
                                !formData.badge && styles.dropdownItemTextSelected,
                                { color: !formData.badge ? '#0B5CAD' : '#64748B' },
                              ]}
                            >
                              {!formData.badge ? '✓  ' : '   '}(None / Clear Badge)
                            </Text>
                          </TouchableOpacity>

                          {activeBadges.map((bg: string) => {
                            const isSelected = formData.badge?.toLowerCase() === bg.toLowerCase();
                            return (
                              <View
                                key={bg}
                                style={[
                                  styles.dropdownItemRow,
                                  isSelected && styles.dropdownItemRowSelected,
                                ]}
                              >
                                <TouchableOpacity
                                  style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}
                                  onPress={() => {
                                    setFormData({ ...formData, badge: bg });
                                    setBadgeDropdownOpen(false);
                                  }}
                                >
                                  <Text
                                    style={[
                                      styles.dropdownItemText,
                                      isSelected && styles.dropdownItemTextSelected,
                                    ]}
                                  >
                                    {isSelected ? '✓ ' : '  '}
                                  </Text>
                                  <View style={styles.miniBadgeOptionChip}>
                                    <Text style={styles.miniBadgeOptionChipText}>{bg}</Text>
                                  </View>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.deleteOptionBtn}
                                  onPress={() => {
                                    deleteTripBadge(bg);
                                    if (formData.badge?.toLowerCase() === bg.toLowerCase()) {
                                      setFormData({ ...formData, badge: '' });
                                    }
                                  }}
                                >
                                  <Text style={styles.deleteOptionBtnText}>✕</Text>
                                </TouchableOpacity>
                              </View>
                            );
                          })}
                        </ScrollView>

                        {/* Add New Badge Inline */}
                        <View style={styles.dropdownAddRow}>
                          <TextInput
                            style={styles.dropdownAddInput}
                            placeholder="New badge..."
                            placeholderTextColor="#94A3B8"
                            value={newBadgeInput}
                            onChangeText={setNewBadgeInput}
                            onSubmitEditing={() => {
                              if (newBadgeInput.trim()) {
                                addTripBadge(newBadgeInput.trim());
                                setFormData({ ...formData, badge: newBadgeInput.trim() });
                                setNewBadgeInput('');
                              }
                            }}
                          />
                          <TouchableOpacity
                            style={styles.dropdownAddBtn}
                            onPress={() => {
                              if (newBadgeInput.trim()) {
                                addTripBadge(newBadgeInput.trim());
                                setFormData({ ...formData, badge: newBadgeInput.trim() });
                                setNewBadgeInput('');
                              }
                            }}
                          >
                            <Text style={styles.dropdownAddBtnText}>+ Add</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                  </View>
                </View>

                {/* Difficulty & Status */}
                <View style={styles.formRow}>
                  <View style={[styles.formGroup, { flex: 1, marginRight: 14 }]}>
                    <Text style={styles.formLabel}>DIFFICULTY LEVEL</Text>
                    <View style={styles.optionPillRow}>
                      {['Easy', 'Moderate', 'Hard'].map((diff) => (
                        <TouchableOpacity
                          key={diff}
                          style={[
                            styles.optionPill,
                            formData.difficulty === diff && styles.activeOptionPill,
                          ]}
                          onPress={() => setFormData({ ...formData, difficulty: diff })}
                        >
                          <Text
                            style={[
                              styles.optionPillText,
                              formData.difficulty === diff && styles.activeOptionPillText,
                            ]}
                          >
                            {diff}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.formLabel}>TRIP STATUS</Text>
                    <View style={styles.optionPillRow}>
                      {['UPCOMING', 'ACTIVE', 'COMPLETED', 'DRAFT'].map((st) => (
                        <TouchableOpacity
                          key={st}
                          style={[
                            styles.optionPill,
                            formData.status === st && styles.activeOptionPill,
                          ]}
                          onPress={() => setFormData({ ...formData, status: st })}
                        >
                          <Text
                            style={[
                              styles.optionPillText,
                              formData.status === st && styles.activeOptionPillText,
                            ]}
                          >
                            {st}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>

                {/* Max Members */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>MAX TRAVELERS / MEMBERS CAPACITY</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. 20"
                    placeholderTextColor="#94A3B8"
                    value={formData.members}
                    onChangeText={(t) => setFormData({ ...formData, members: t })}
                  />
                </View>

                {/* Fitness Level */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>FITNESS LEVEL</Text>
                  <View style={styles.optionPillRow}>
                    {['Hiking', 'Trekking', 'Camping', 'Easy', 'Moderate', 'High'].map((fit) => {
                      const isSelected = (formData.fitnessLevel || '').toLowerCase() === fit.toLowerCase();
                      return (
                        <TouchableOpacity
                          key={fit}
                          style={[
                            styles.optionPill,
                            isSelected && styles.activeOptionPill,
                          ]}
                          onPress={() => setFormData({ ...formData, fitnessLevel: fit })}
                        >
                          <Text
                            style={[
                              styles.optionPillText,
                              isSelected && styles.activeOptionPillText,
                            ]}
                          >
                            {fit}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Trip Start & End Dates */}
                <View style={styles.formRow}>
                  <View style={[styles.formGroup, { flex: 1, marginRight: 14 }]}>
                    <Text style={styles.formLabel}>TRIP START DATE</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. 2026-06-01"
                      placeholderTextColor="#94A3B8"
                      value={formData.tripStartDate}
                      onChangeText={(t) => setFormData({ ...formData, tripStartDate: t })}
                    />
                  </View>

                  <View style={[styles.formGroup, { flex: 1 }]}>
                    <Text style={styles.formLabel}>TRIP END DATE</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="e.g. 2026-06-06"
                      placeholderTextColor="#94A3B8"
                      value={formData.tripEndDate}
                      onChangeText={(t) => setFormData({ ...formData, tripEndDate: t })}
                    />
                  </View>
                </View>

                {/* Number of Buses Dropdown */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>NUMBER OF BUSES</Text>
                  <TouchableOpacity
                    style={[
                      styles.dropdownTrigger,
                      busesDropdownOpen && styles.dropdownTriggerActive,
                    ]}
                    onPress={() => {
                      setBusesDropdownOpen(!busesDropdownOpen);
                      setCategoryDropdownOpen(false);
                      setBadgeDropdownOpen(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.dropdownTriggerText}>
                      {formData.numberOfBuses ? `${formData.numberOfBuses} Bus${parseInt(formData.numberOfBuses) > 1 ? 'es' : ''}` : 'Select...'}
                    </Text>
                    <Text style={styles.dropdownChevron}>
                      {busesDropdownOpen ? '▲' : '▼'}
                    </Text>
                  </TouchableOpacity>

                  {busesDropdownOpen && (
                    <View style={[styles.dropdownMenu, { maxHeight: 200 }]}>
                      <Text style={styles.dropdownSectionTitle}>SELECT NUMBER OF BUSES</Text>
                      <ScrollView style={{ maxHeight: 160 }} nestedScrollEnabled showsVerticalScrollIndicator={true}>
                        {BUS_OPTIONS.map((num) => {
                          const isSelected = formData.numberOfBuses === num;
                          return (
                            <TouchableOpacity
                              key={num}
                              style={[
                                styles.dropdownItemRow,
                                isSelected && styles.dropdownItemRowSelected,
                              ]}
                              onPress={() => {
                                setFormData({ ...formData, numberOfBuses: num });
                                setBusesDropdownOpen(false);
                              }}
                            >
                              <Text
                                style={[
                                  styles.dropdownItemText,
                                  isSelected && styles.dropdownItemTextSelected,
                                ]}
                              >
                                {isSelected ? '✓  ' : '   '}{num} Bus{parseInt(num) > 1 ? 'es' : ''}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </View>
                  )}
                </View>

                {/* Additional Services */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>ADDITIONAL SERVICES</Text>
                  <Text style={[styles.formLabel, { fontSize: 11, color: '#64748B', marginBottom: 10, marginTop: -4 }]}>
                    Select all services included in this trip package
                  </Text>
                  <View style={styles.servicesGrid}>
                    {ADDITIONAL_SERVICES_OPTIONS.map((service) => {
                      const isSelected = formData.additionalServices.includes(service);
                      return (
                        <TouchableOpacity
                          key={service}
                          style={[
                            styles.serviceChip,
                            isSelected && styles.serviceChipActive,
                          ]}
                          onPress={() => {
                            const updated = isSelected
                              ? formData.additionalServices.filter((s: string) => s !== service)
                              : [...formData.additionalServices, service];
                            setFormData({ ...formData, additionalServices: updated });
                          }}
                          activeOpacity={0.75}
                        >
                          <Text style={[styles.serviceChipText, isSelected && styles.serviceChipTextActive]}>
                            {isSelected ? '✓ ' : ''}{service}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Description */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>CARD OVERVIEW DESCRIPTION</Text>
                  <TextInput
                    style={[styles.formInput, { height: 70 }]}
                    placeholder="Brief description for trip cards..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    numberOfLines={2}
                    textAlignVertical="top"
                    value={formData.description}
                    onChangeText={(t) => setFormData({ ...formData, description: t })}
                  />
                </View>

                {/* Full About / Experience Text */}
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>FULL ABOUT / EXPERIENCE DESCRIPTION (VIEW DETAILS SCREEN)</Text>
                  <TextInput
                    style={[styles.formInput, { height: 110 }]}
                    placeholder="Comprehensive overview paragraphs displayed when user opens View Details..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    value={formData.aboutText}
                    onChangeText={(t) => setFormData({ ...formData, aboutText: t })}
                  />
                </View>

                {/* ================= ADVENTURE TIMELINE BUILDER (MULTI-DAY) ================= */}
                <View style={[styles.formGroup, { marginTop: 15, padding: 18, backgroundColor: '#F8FAFC', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <View>
                      <Text style={[styles.formLabel, { color: '#0B5CAD', fontSize: 13, fontWeight: '800', marginBottom: 2 }]}>
                        ADVENTURE TIMELINE BUILDER
                      </Text>
                      <Text style={{ fontSize: 11, color: '#64748B' }}>
                        Configure multi-day schedules with departure, stops/destinations, and return times
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#0B5CAD',
                        paddingHorizontal: 14,
                        paddingVertical: 7,
                        borderRadius: 18,
                        cursor: 'pointer',
                      }}
                      onPress={() => {
                        const currentDays = formData.itineraryDays || [];
                        const nextDayNum = currentDays.length + 1;
                        const newDay = {
                          dayNumber: nextDayNum,
                          dayLabel: `Day ${nextDayNum}`,
                          departureTime: '7:00 AM',
                          returnTime: '8:00 PM',
                          destinations: [
                            { name: 'Morning Scenic Spot', desc: 'Sightseeing and morning exploration', time: '9:00 AM' },
                            { name: 'Afternoon Trail Point', desc: 'Guided trek and photography break', time: '1:00 PM' },
                          ],
                        };
                        const updatedDays = [...currentDays, newDay];
                        setFormData({
                          ...formData,
                          itineraryDays: updatedDays,
                          duration: `${updatedDays.length} ${updatedDays.length === 1 ? 'Day' : 'Days'}`,
                        });
                      }}
                    >
                      <Ionicons name="add-circle-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                      <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>+ Add Day</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Day by Day Cards */}
                  {(formData.itineraryDays || []).map((dayPlan: any, dIdx: number) => (
                    <View
                      key={dIdx}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 14,
                        padding: 16,
                        marginBottom: 16,
                        borderWidth: 1,
                        borderColor: '#E2E8F0',
                      }}
                    >
                      {/* Day Header Row */}
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <View style={{ backgroundColor: '#0B5CAD', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>DAY {dIdx + 1}</Text>
                          </View>
                          <TextInput
                            style={[styles.formInput, { height: 34, width: 130, paddingVertical: 4, fontSize: 12, fontWeight: '700' }]}
                            value={dayPlan.dayLabel || `Day ${dIdx + 1}`}
                            onChangeText={(text) => {
                              const updated = [...formData.itineraryDays];
                              updated[dIdx] = { ...updated[dIdx], dayLabel: text };
                              setFormData({ ...formData, itineraryDays: updated });
                            }}
                            placeholder="e.g. Day 1"
                          />
                        </View>

                        {formData.itineraryDays.length > 1 && (
                          <TouchableOpacity
                            onPress={() => {
                              const updated = formData.itineraryDays.filter((_: any, idx: number) => idx !== dIdx);
                              setFormData({
                                ...formData,
                                itineraryDays: updated,
                                duration: `${updated.length} ${updated.length === 1 ? 'Day' : 'Days'}`,
                              });
                            }}
                            style={{ padding: 4, cursor: 'pointer' }}
                          >
                            <Ionicons name="trash-outline" size={18} color="#EF4444" />
                          </TouchableOpacity>
                        )}
                      </View>

                      {/* Departure and Return Times Row */}
                      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.formLabel, { fontSize: 11, color: '#0B5CAD', marginBottom: 4 }]}>
                            DEPARTURE TIME
                          </Text>
                          <TextInput
                            style={[styles.formInput, { height: 38, fontSize: 12 }]}
                            value={dayPlan.departureTime || ''}
                            onChangeText={(text) => {
                              const updated = [...formData.itineraryDays];
                              updated[dIdx] = { ...updated[dIdx], departureTime: text };
                              setFormData({ ...formData, itineraryDays: updated });
                            }}
                            placeholder="e.g. 6:00 AM"
                            placeholderTextColor="#94A3B8"
                          />
                        </View>

                        <View style={{ flex: 1 }}>
                          <Text style={[styles.formLabel, { fontSize: 11, color: '#059669', marginBottom: 4 }]}>
                            RETURN TIME
                          </Text>
                          <TextInput
                            style={[styles.formInput, { height: 38, fontSize: 12 }]}
                            value={dayPlan.returnTime || ''}
                            onChangeText={(text) => {
                              const updated = [...formData.itineraryDays];
                              updated[dIdx] = { ...updated[dIdx], returnTime: text };
                              setFormData({ ...formData, itineraryDays: updated });
                            }}
                            placeholder="e.g. 8:00 PM"
                            placeholderTextColor="#94A3B8"
                          />
                        </View>
                      </View>

                      {/* Destinations Sub-List */}
                      <View style={{ borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 12 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <Text style={{ fontSize: 11, fontWeight: '700', color: '#475569' }}>
                            DESTINATIONS & STOPS ({dayPlan.destinations?.length || 0})
                          </Text>
                          <TouchableOpacity
                            onPress={() => {
                              const updated = [...formData.itineraryDays];
                              const currentDest = updated[dIdx].destinations || [];
                              updated[dIdx].destinations = [
                                ...currentDest,
                                { name: '', desc: '', time: '' },
                              ];
                              setFormData({ ...formData, itineraryDays: updated });
                            }}
                            style={{ flexDirection: 'row', alignItems: 'center', cursor: 'pointer' }}
                          >
                            <Ionicons name="add" size={14} color="#0B5CAD" />
                            <Text style={{ fontSize: 11, color: '#0B5CAD', fontWeight: '700', marginLeft: 2 }}>+ Add Stop</Text>
                          </TouchableOpacity>
                        </View>

                        {(dayPlan.destinations || []).map((dest: any, destIdx: number) => (
                          <View
                            key={destIdx}
                            style={{
                              backgroundColor: '#F8FAFC',
                              borderRadius: 10,
                              padding: 10,
                              marginBottom: 8,
                              borderWidth: 1,
                              borderColor: '#E2E8F0',
                            }}
                          >
                            {/* Row 1: Stop Number + Destination Name + Time + Reorder/Delete */}
                            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#0B5CAD', justifyContent: 'center', alignItems: 'center' }}>
                                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>{destIdx + 1}</Text>
                              </View>

                              {/* Destination Name */}
                              <TextInput
                                style={[styles.formInput, { flex: 2, height: 32, fontSize: 12, paddingVertical: 4 }]}
                                value={dest.name || ''}
                                onChangeText={(text) => {
                                  const updated = [...formData.itineraryDays];
                                  updated[dIdx].destinations[destIdx].name = text;
                                  setFormData({ ...formData, itineraryDays: updated });
                                }}
                                placeholder="Destination Name (e.g. Ayubia Tunnel)"
                                placeholderTextColor="#94A3B8"
                              />

                              {/* Stop Time */}
                              <TextInput
                                style={[styles.formInput, { flex: 1, height: 32, fontSize: 11, paddingVertical: 4 }]}
                                value={dest.time || ''}
                                onChangeText={(text) => {
                                  const updated = [...formData.itineraryDays];
                                  updated[dIdx].destinations[destIdx].time = text;
                                  setFormData({ ...formData, itineraryDays: updated });
                                }}
                                placeholder="Time (e.g. 10:00 AM)"
                                placeholderTextColor="#94A3B8"
                              />

                              {/* Reorder Buttons */}
                              <View style={{ flexDirection: 'row', gap: 2 }}>
                                {destIdx > 0 && (
                                  <TouchableOpacity
                                    onPress={() => {
                                      const updated = [...formData.itineraryDays];
                                      const arr = [...updated[dIdx].destinations];
                                      const tmp = arr[destIdx];
                                      arr[destIdx] = arr[destIdx - 1];
                                      arr[destIdx - 1] = tmp;
                                      updated[dIdx].destinations = arr;
                                      setFormData({ ...formData, itineraryDays: updated });
                                    }}
                                    style={{ padding: 4 }}
                                  >
                                    <Ionicons name="arrow-up" size={14} color="#64748B" />
                                  </TouchableOpacity>
                                )}
                                {destIdx < (dayPlan.destinations || []).length - 1 && (
                                  <TouchableOpacity
                                    onPress={() => {
                                      const updated = [...formData.itineraryDays];
                                      const arr = [...updated[dIdx].destinations];
                                      const tmp = arr[destIdx];
                                      arr[destIdx] = arr[destIdx + 1];
                                      arr[destIdx + 1] = tmp;
                                      updated[dIdx].destinations = arr;
                                      setFormData({ ...formData, itineraryDays: updated });
                                    }}
                                    style={{ padding: 4 }}
                                  >
                                    <Ionicons name="arrow-down" size={14} color="#64748B" />
                                  </TouchableOpacity>
                                )}
                                <TouchableOpacity
                                  onPress={() => {
                                    const updated = [...formData.itineraryDays];
                                    updated[dIdx].destinations = updated[dIdx].destinations.filter((_: any, idx: number) => idx !== destIdx);
                                    setFormData({ ...formData, itineraryDays: updated });
                                  }}
                                  style={{ padding: 4 }}
                                >
                                  <Ionicons name="close-circle-outline" size={16} color="#EF4444" />
                                </TouchableOpacity>
                              </View>
                            </View>

                            {/* Row 2: About / Highlights Pill Input */}
                            <TextInput
                              style={[styles.formInput, { height: 30, fontSize: 11, paddingVertical: 4, backgroundColor: '#FFFFFF' }]}
                              value={dest.aboutSpot || ''}
                              onChangeText={(text) => {
                                const updated = [...formData.itineraryDays];
                                updated[dIdx].destinations[destIdx].aboutSpot = text;
                                setFormData({ ...formData, itineraryDays: updated });
                              }}
                              placeholder="About / Highlights (e.g. Historic Tunnel • 4km Trail • Scenic Viewpoint)"
                              placeholderTextColor="#94A3B8"
                            />
                          </View>
                        ))}
                      </View>
                    </View>
                  ))}
                </View>

                {/* ================= INDIVIDUAL IMAGE CONTROLS FOR VIEW TRIP DETAILS ================= */}
                <View style={[styles.formGroup, { marginTop: 15, padding: 18, backgroundColor: '#F8FAFC', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0' }]}>
                  <Text style={[styles.formLabel, { color: '#0B5CAD', fontSize: 13, fontWeight: '800', marginBottom: 2 }]}>
                    INDIVIDUAL IMAGE CONTROLS (VIEW TRIP DETAILS)
                  </Text>
                  <Text style={{ fontSize: 11, color: '#64748B', marginBottom: 16 }}>
                    Manage every image displayed throughout the trip details screen with dedicated upload and preview controls.
                  </Text>

                  {/* Slot 1: Main Cover Image */}
                  <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E293B' }}>1. Main Cover Image</Text>
                      <TouchableOpacity
                        style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B5CAD', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 }}
                        onPress={() => handlePickAndUploadTripImage('imageKey')}
                        disabled={uploadingImageField === 'imageKey'}
                      >
                        {uploadingImageField === 'imageKey' ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons name="cloud-upload-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>Upload Cover</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Image source={resolveAsset(formData.imageKey, 'hunza.jpg')} style={{ width: 80, height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' }} />
                      <View style={{ flex: 1 }}>
                        <TextInput
                          style={[styles.formInput, { height: 34, fontSize: 11, paddingVertical: 4 }]}
                          placeholder="Preset name (hunza.jpg) or image URL"
                          placeholderTextColor="#94A3B8"
                          value={formData.imageKey.startsWith('data:') ? '(Uploaded Base64 image)' : formData.imageKey}
                          onChangeText={(t) => setFormData({ ...formData, imageKey: t })}
                        />
                      </View>
                    </View>
                  </View>

                  {/* Slot 2: Full Experience Section Image */}
                  <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E293B' }}>2. Full Experience Section Image</Text>
                      <TouchableOpacity
                        style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B5CAD', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 }}
                        onPress={() => handlePickAndUploadTripImage('aboutImageKey')}
                        disabled={uploadingImageField === 'aboutImageKey'}
                      >
                        {uploadingImageField === 'aboutImageKey' ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons name="cloud-upload-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>Upload Image</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Image source={resolveAsset(formData.aboutImageKey || formData.imageKey, 'aboutTrip.jpg')} style={{ width: 80, height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' }} />
                      <View style={{ flex: 1 }}>
                        <TextInput
                          style={[styles.formInput, { height: 34, fontSize: 11, paddingVertical: 4 }]}
                          placeholder="Image file or URL for Full Experience section"
                          placeholderTextColor="#94A3B8"
                          value={formData.aboutImageKey?.startsWith('data:') ? '(Uploaded Base64 image)' : (formData.aboutImageKey || '')}
                          onChangeText={(t) => setFormData({ ...formData, aboutImageKey: t })}
                        />
                      </View>
                    </View>
                  </View>

                  {/* Slot 3: Capture Moments Image 1 */}
                  <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E293B' }}>3. Capture Moments Image 1 (Left Tall)</Text>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {formData.captureMoment1 ? (
                          <TouchableOpacity
                            style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}
                            onPress={() => setFormData({ ...formData, captureMoment1: '' })}
                          >
                            <Text style={{ color: '#64748B', fontSize: 11 }}>Reset</Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity
                          style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B5CAD', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 }}
                          onPress={() => handlePickAndUploadTripImage('captureMoment1')}
                          disabled={uploadingImageField === 'captureMoment1'}
                        >
                          {uploadingImageField === 'captureMoment1' ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <>
                              <Ionicons name="cloud-upload-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>Upload Photo</Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Image source={resolveAsset(formData.captureMoment1 || formData.imageKey, 'hunza.jpg')} style={{ width: 80, height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' }} />
                      <View style={{ flex: 1 }}>
                        <TextInput
                          style={[styles.formInput, { height: 34, fontSize: 11, paddingVertical: 4 }]}
                          placeholder="Image URL or leave empty for dynamic gallery rotation"
                          placeholderTextColor="#94A3B8"
                          value={formData.captureMoment1?.startsWith('data:') ? '(Uploaded Base64 image)' : (formData.captureMoment1 || '')}
                          onChangeText={(t) => setFormData({ ...formData, captureMoment1: t })}
                        />
                      </View>
                    </View>
                  </View>

                  {/* Slot 4: Capture Moments Image 2 */}
                  <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E293B' }}>4. Capture Moments Image 2 (Top Square 1)</Text>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {formData.captureMoment2 ? (
                          <TouchableOpacity
                            style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}
                            onPress={() => setFormData({ ...formData, captureMoment2: '' })}
                          >
                            <Text style={{ color: '#64748B', fontSize: 11 }}>Reset</Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity
                          style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B5CAD', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 }}
                          onPress={() => handlePickAndUploadTripImage('captureMoment2')}
                          disabled={uploadingImageField === 'captureMoment2'}
                        >
                          {uploadingImageField === 'captureMoment2' ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <>
                              <Ionicons name="cloud-upload-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>Upload Photo</Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Image source={resolveAsset(formData.captureMoment2 || 'hub2.jpg', 'hub2.jpg')} style={{ width: 80, height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' }} />
                      <View style={{ flex: 1 }}>
                        <TextInput
                          style={[styles.formInput, { height: 34, fontSize: 11, paddingVertical: 4 }]}
                          placeholder="Image URL or leave empty for dynamic gallery rotation"
                          placeholderTextColor="#94A3B8"
                          value={formData.captureMoment2?.startsWith('data:') ? '(Uploaded Base64 image)' : (formData.captureMoment2 || '')}
                          onChangeText={(t) => setFormData({ ...formData, captureMoment2: t })}
                        />
                      </View>
                    </View>
                  </View>

                  {/* Slot 5: Capture Moments Image 3 */}
                  <View style={{ backgroundColor: '#FFFFFF', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#E2E8F0' }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E293B' }}>5. Capture Moments Image 3 (Top Square 2)</Text>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {formData.captureMoment3 ? (
                          <TouchableOpacity
                            style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 }}
                            onPress={() => setFormData({ ...formData, captureMoment3: '' })}
                          >
                            <Text style={{ color: '#64748B', fontSize: 11 }}>Reset</Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity
                          style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B5CAD', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 }}
                          onPress={() => handlePickAndUploadTripImage('captureMoment3')}
                          disabled={uploadingImageField === 'captureMoment3'}
                        >
                          {uploadingImageField === 'captureMoment3' ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <>
                              <Ionicons name="cloud-upload-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>Upload Photo</Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Image source={resolveAsset(formData.captureMoment3 || 'hub3.jpg', 'hub3.jpg')} style={{ width: 80, height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' }} />
                      <View style={{ flex: 1 }}>
                        <TextInput
                          style={[styles.formInput, { height: 34, fontSize: 11, paddingVertical: 4 }]}
                          placeholder="Image URL or leave empty for dynamic gallery rotation"
                          placeholderTextColor="#94A3B8"
                          value={formData.captureMoment3?.startsWith('data:') ? '(Uploaded Base64 image)' : (formData.captureMoment3 || '')}
                          onChangeText={(t) => setFormData({ ...formData, captureMoment3: t })}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveTrip}>
                <Text style={styles.saveBtnText}>
                  {editingTripId ? 'Save & Publish Changes' : 'Create & Publish Expedition'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Standalone Presets Manager Modal */}
      <Modal visible={managePresetsModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { maxWidth: 760 }]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Expedition Presets Manager</Text>
                <Text style={styles.modalSubTitle}>
                  Add or delete Category and Badge Tag options available in the expedition dropdowns.
                </Text>
              </View>
              <TouchableOpacity onPress={() => setManagePresetsModalVisible(false)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.presetsManagerColumns}>
              {/* Categories Column */}
              <View style={styles.presetsManagerCol}>
                <View style={styles.presetsColHeader}>
                  <Text style={styles.presetsColTitle}>📂 Categories ({activeCategories.length})</Text>
                  <Text style={styles.presetsColDesc}>Options available in the Category dropdown</Text>
                </View>

                {/* Add Category Form */}
                <View style={styles.presetsAddRow}>
                  <TextInput
                    style={styles.presetsAddInput}
                    placeholder="Enter new category name..."
                    placeholderTextColor="#94A3B8"
                    value={standaloneCategoryInput}
                    onChangeText={setStandaloneCategoryInput}
                    onSubmitEditing={() => {
                      if (standaloneCategoryInput.trim()) {
                        addTripCategory(standaloneCategoryInput.trim());
                        setStandaloneCategoryInput('');
                      }
                    }}
                  />
                  <TouchableOpacity
                    style={styles.presetsAddBtn}
                    onPress={() => {
                      if (standaloneCategoryInput.trim()) {
                        addTripCategory(standaloneCategoryInput.trim());
                        setStandaloneCategoryInput('');
                      }
                    }}
                  >
                    <Text style={styles.presetsAddBtnText}>+ Add</Text>
                  </TouchableOpacity>
                </View>

                {/* List of Categories */}
                <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                  <View style={styles.presetsItemList}>
                    {activeCategories.map((cat: string) => {
                      const tripCount = trips.filter((t: any) => t.category?.toLowerCase() === cat.toLowerCase()).length;
                      return (
                        <View key={cat} style={styles.presetsItemCard}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.presetsItemName}>{cat}</Text>
                            <Text style={styles.presetsItemMeta}>{tripCount} expedition{tripCount !== 1 ? 's' : ''}</Text>
                          </View>
                          <TouchableOpacity
                            style={styles.presetsItemDeleteBtn}
                            onPress={() => deleteTripCategory(cat)}
                          >
                            <Text style={styles.presetsItemDeleteBtnText}>✕ Delete</Text>
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>

              {/* Badges Column */}
              <View style={styles.presetsManagerCol}>
                <View style={styles.presetsColHeader}>
                  <Text style={styles.presetsColTitle}>🏷️ Badge Tags ({activeBadges.length})</Text>
                  <Text style={styles.presetsColDesc}>Options available in the Badge Tag dropdown</Text>
                </View>

                {/* Add Badge Form */}
                <View style={styles.presetsAddRow}>
                  <TextInput
                    style={styles.presetsAddInput}
                    placeholder="Enter new badge tag..."
                    placeholderTextColor="#94A3B8"
                    value={standaloneBadgeInput}
                    onChangeText={setStandaloneBadgeInput}
                    onSubmitEditing={() => {
                      if (standaloneBadgeInput.trim()) {
                        addTripBadge(standaloneBadgeInput.trim());
                        setStandaloneBadgeInput('');
                      }
                    }}
                  />
                  <TouchableOpacity
                    style={styles.presetsAddBtn}
                    onPress={() => {
                      if (standaloneBadgeInput.trim()) {
                        addTripBadge(standaloneBadgeInput.trim());
                        setStandaloneBadgeInput('');
                      }
                    }}
                  >
                    <Text style={styles.presetsAddBtnText}>+ Add</Text>
                  </TouchableOpacity>
                </View>

                {/* List of Badges */}
                <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                  <View style={styles.presetsItemList}>
                    {activeBadges.map((bg: string) => {
                      const tripCount = trips.filter((t: any) => t.badge?.toLowerCase() === bg.toLowerCase()).length;
                      return (
                        <View key={bg} style={styles.presetsItemCard}>
                          <View style={{ flex: 1 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <View style={styles.miniBadgeOptionChip}>
                                <Text style={styles.miniBadgeOptionChipText}>{bg}</Text>
                              </View>
                            </View>
                            <Text style={styles.presetsItemMeta}>{tripCount} expedition{tripCount !== 1 ? 's' : ''}</Text>
                          </View>
                          <TouchableOpacity
                            style={styles.presetsItemDeleteBtn}
                            onPress={() => deleteTripBadge(bg)}
                          >
                            <Text style={styles.presetsItemDeleteBtnText}>✕ Delete</Text>
                          </TouchableOpacity>
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => setManagePresetsModalVisible(false)}
              >
                <Text style={styles.saveBtnText}>Done / Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
  },

  sidebar: {
    width: 220,
    minHeight: '100%',
  },

  main: {
    flex: 1,
    minWidth: 0,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 36,
    paddingTop: 28,
    paddingBottom: 60,
    minWidth: 800,
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },

  heroBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: 16,
  },

  heroLeft: {
    flex: 1,
    minWidth: 280,
  },

  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },

  heroBadgePill: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0B5CAD',
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    letterSpacing: 0.5,
  },

  heroActionsRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },

  addBtn: {
    backgroundColor: '#0B5CAD',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    shadowColor: '#0B5CAD',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },

  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    gap: 16,
  },

  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 44,
  },

  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    height: '100%',
  },

  tabFilters: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },

  tabBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },

  activeTabBtn: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },

  tabBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },

  activeTabBtnText: {
    color: '#0B5CAD',
    fontWeight: '800',
  },

  tableContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 10,
  },

  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },

  th: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.5,
  },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },

  td: {
    fontSize: 14,
    color: '#334155',
  },

  tripThumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },

  tripTitleText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },

  badgeChip: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B5CAD',
  },

  membersText: {
    fontSize: 12,
    color: '#64748B',
  },

  diffBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },

  diffText: {
    fontSize: 12,
    fontWeight: '700',
  },

  statusTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: '800',
  },

  statusUpcoming: {
    color: '#0284C7',
    backgroundColor: '#E0F2FE',
  },

  statusActive: {
    color: '#16A34A',
    backgroundColor: '#DCFCE7',
  },

  statusCompleted: {
    color: '#475569',
    backgroundColor: '#F1F5F9',
  },

  statusDraft: {
    color: '#9333EA',
    backgroundColor: '#F3E8FF',
  },

  tdActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },

  editActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },

  editActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B5CAD',
  },

  deleteActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },

  deleteActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DC2626',
  },

  emptyState: {
    padding: 40,
    alignItems: 'center',
  },

  emptyText: {
    fontSize: 14,
    color: '#64748B',
  },

  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  modalContent: {
    width: '100%',
    maxWidth: 680,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 25,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },

  modalSubTitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
  },

  closeBtn: {
    padding: 6,
  },

  closeBtnText: {
    fontSize: 18,
    color: '#64748B',
    fontWeight: '700',
  },

  formGrid: {
    gap: 16,
    paddingRight: 4,
  },

  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  formGroup: {
    gap: 6,
  },

  formLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
    letterSpacing: 0.5,
  },

  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
    color: '#0F172A',
  },

  optionPillRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },

  optionPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  activeOptionPill: {
    backgroundColor: '#0B5CAD',
    borderColor: '#0B5CAD',
  },

  optionPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },

  activeOptionPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },

  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 4,
  },

  presetBtn: {
    width: '31%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    gap: 8,
  },

  activePresetBtn: {
    borderColor: '#0B5CAD',
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
  },

  presetImg: {
    width: 32,
    height: 32,
    borderRadius: 6,
  },

  presetLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
    flex: 1,
  },

  activePresetLabel: {
    color: '#0B5CAD',
    fontWeight: '800',
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },

  cancelBtn: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },

  cancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },

  saveBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#0B5CAD',
  },

  saveBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  /* Preset Management & Dropdown Styles */
  sortDaysBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },

  sortDaysBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803D',
  },

  managePresetsBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },

  managePresetsBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B5CAD',
  },

  formLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },

  miniManageBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#EFF6FF',
  },

  miniManageBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0B5CAD',
  },

  dropdownTrigger: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dropdownTriggerActive: {
    borderColor: '#0B5CAD',
    backgroundColor: '#FFFFFF',
  },

  dropdownTriggerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },

  dropdownPlaceholderText: {
    fontSize: 14,
    color: '#94A3B8',
  },

  dropdownChevron: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '800',
    marginLeft: 8,
  },

  dropdownMenu: {
    marginTop: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  dropdownSectionTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingHorizontal: 4,
  },

  dropdownItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 3,
  },

  dropdownItemRowSelected: {
    backgroundColor: '#EFF6FF',
  },

  dropdownItemText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '500',
  },

  dropdownItemTextSelected: {
    color: '#0B5CAD',
    fontWeight: '800',
  },

  deleteOptionBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#FEE2E2',
    marginLeft: 6,
  },

  deleteOptionBtnText: {
    fontSize: 11,
    color: '#EF4444',
    fontWeight: '800',
  },

  dropdownAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },

  dropdownAddInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 36,
    fontSize: 12,
    color: '#0F172A',
  },

  dropdownAddBtn: {
    backgroundColor: '#0B5CAD',
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  dropdownAddBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  miniBadgePreview: {
    backgroundColor: '#0B5CAD',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },

  miniBadgePreviewText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  miniBadgeOptionChip: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },

  miniBadgeOptionChipText: {
    color: '#0B5CAD',
    fontSize: 11,
    fontWeight: '700',
  },

  /* Standalone Presets Modal Styles */
  presetsManagerColumns: {
    flexDirection: 'row',
    gap: 20,
    marginVertical: 10,
  },

  presetsManagerCol: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  presetsColHeader: {
    marginBottom: 12,
  },

  presetsColTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },

  presetsColDesc: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },

  presetsAddRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },

  presetsAddInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 38,
    fontSize: 13,
    color: '#0F172A',
  },

  presetsAddBtn: {
    backgroundColor: '#0B5CAD',
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  presetsAddBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  presetsItemList: {
    gap: 8,
  },

  presetsItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 10,
  },

  presetsItemName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },

  presetsItemMeta: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },

  presetsItemDeleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
  },

  presetsItemDeleteBtnText: {
    fontSize: 11,
    color: '#DC2626',
    fontWeight: '700',
  },

  /* Additional Services Checkbox Grid */
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  serviceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    cursor: 'pointer',
  },

  serviceChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0B5CAD',
  },

  serviceChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },

  serviceChipTextActive: {
    color: '#0B5CAD',
    fontWeight: '800',
  },

  /* Add New Image Button */
  addImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B5CAD',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
    cursor: 'pointer',
  },

  addImageBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  idChip: {
    backgroundColor: '#0B5CAD',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    minWidth: 68,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B5CAD',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },

  idChipText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
});