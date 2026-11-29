import React, { useState, useEffect, useMemo } from "react";
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TextInput,
  Dimensions,
  Platform,
  Linking,
} from "react-native";
import gsap from "gsap";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import Header from "../components/Header";
import Footer from "../components/Footer";
import useResponsive from "../hooks/useResponsive";
import { useData, resolveAsset } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { animateHero, animateCards } from "../utils/animations";

const { height, width } = Dimensions.get("window");

export default function ExploreTripsScreen({ route }) {
  const navigation = useNavigation();
  const initialCategory = route?.params?.category || route?.params?.filter || "All";
  const categoryTripIds = route?.params?.categoryTripIds || [];
  const { trips, featuredHubTripIds = [], tripCategories = [], tripsLoading, contactContent, socialLinks, homeContent } = useData();
  const { userProfile, updateUserProfile } = useAuth();
  const [activeFilter, setActiveFilter] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const TRIPS_PER_PAGE = 8;

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchQuery]);

  useEffect(() => {
    if (route?.params?.category) {
      setActiveFilter(route.params.category);
    } else if (route?.params?.filter) {
      setActiveFilter(route.params.filter);
    }
  }, [route?.params?.category, route?.params?.filter]);

  const handleOpenWhatsAppChat = () => {
    const rawNumber = contactContent?.whatsapp || socialLinks?.whatsapp || "+923121578099";
    const cleanNumber = String(rawNumber).replace(/[^0-9]/g, "");
    const text = encodeURIComponent("Hello Ace Adventure Club! I want to get updates on upcoming trips & adventures.");
    const url = `https://wa.me/${cleanNumber || "923121578099"}?text=${text}`;
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.open(url, "_blank");
    } else {
      Linking.openURL(url).catch((err) => console.warn("WhatsApp open error:", err));
    }
  };

  const toggleWishlist = async (trip) => {
    const current = userProfile?.wishlist || [];
    const exists = current.some((w) => w.id === trip.id || w.name === trip.title);
    let updated;
    if (exists) {
      updated = current.filter((w) => w.id !== trip.id && w.name !== trip.title);
    } else {
      updated = [...current, { id: trip.id, name: trip.title, tag: trip.location || "Trip" }];
    }
    await updateUserProfile({ wishlist: updated });
  };

  const isWishlisted = (trip) => {
    const current = userProfile?.wishlist || [];
    return current.some((w) => w.id === trip.id || w.name === trip.title);
  };
  const {
    isMobile,
    isDesktop,
    isTablet,
    isLargeDesktop,
    contentMaxWidth,
    paddingHorizontal,
  } = useResponsive();

  const filteredTrips = (trips || []).filter((t) => {
    // Hide DRAFT trips from public website
    if (t.status === "DRAFT") return false;

    const matchesSearch =
      !searchQuery.trim() ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;
    if (!activeFilter || activeFilter === "All") return true;

    // Check if category has explicitly assigned trips in homeContent.adventureCategories
    const matchedCategoryConfig = (homeContent?.adventureCategories || []).find(
      (c) => (c.title || "").trim().toLowerCase() === activeFilter.trim().toLowerCase()
    );
    if (
      matchedCategoryConfig &&
      Array.isArray(matchedCategoryConfig.assignedTripIds) &&
      matchedCategoryConfig.assignedTripIds.length > 0
    ) {
      if (matchedCategoryConfig.assignedTripIds.includes(String(t.id))) return true;
    }

    const tCat = (t.category || "").trim().toLowerCase();
    const filterCat = activeFilter.trim().toLowerCase();

    if (tCat === filterCat) return true;

    if (filterCat === "one day trip" || filterCat === "one-day-trip") {
      const dur = (t.duration || "").toLowerCase();
      return dur.includes("1 day") || dur.includes("one day") || tCat.includes("one day");
    }
    if (filterCat === "hiking") return tCat === "hiking" || tCat.includes("hike");
    if (filterCat === "camping") return tCat === "camping" || tCat.includes("camp");
    if (filterCat === "trekking") return tCat === "trekking" || tCat.includes("trek");
    if (filterCat === "mountains") return tCat === "trekking" || (t.location && t.location.includes("Gilgit"));
    if (filterCat === "nature") return tCat === "nature trails";
    if (filterCat === "heritage") return t.title.includes("Hunza") || t.title.includes("Heritage");

    return false;
  });

  useEffect(() => {
    animateHero(".gsap-hero-item");
  }, []);

  useEffect(() => {
    animateCards(".gsap-card");
  }, [activeFilter, searchQuery, filteredTrips.length, currentPage]);

  const totalPages = Math.ceil(filteredTrips.length / TRIPS_PER_PAGE);
  const paginatedTrips = filteredTrips.slice((currentPage - 1) * TRIPS_PER_PAGE, currentPage * TRIPS_PER_PAGE);

  const homeCatTitles = (homeContent?.adventureCategories || []).map((c) => c.title).filter(Boolean);
  const baseCategories = tripCategories && tripCategories.length > 0
    ? tripCategories
    : ["Hiking", "Camping", "Trekking", "One Day Trip", "Nature Trails", "Mountaineering", "Road Trip"];
  const combinedCategories = Array.from(new Set([...baseCategories, ...homeCatTitles, "One Day Trip"]));

  const categoryFilters = [
    "All",
    ...combinedCategories,
  ];

  const popularHubTrips = useMemo(() => {
    const active = (trips || []).filter((t) => t && t.status !== "DRAFT");
    if (!active.length) return [];
    const selected = (featuredHubTripIds || [])
      .map((id) => active.find((t) => String(t.id) === String(id)))
      .filter(Boolean);
    const remaining = active.filter((t) => !selected.some((s) => String(s.id) === String(t.id)));
    return [...selected, ...remaining].slice(0, 3);
  }, [trips, featuredHubTripIds]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ================= HERO SECTION ================= */}
        <ImageBackground
          source={require("../../assets/explore-hero.jpg")}
          style={[styles.hero, { height: isDesktop ? 650 : height * 0.85 }]}
          resizeMode="cover"
        >
          <View style={[styles.overlay, { paddingHorizontal: paddingHorizontal }]}>
            <Header />

            <View style={[styles.heroContent, { maxWidth: contentMaxWidth, width: "100%", alignSelf: "center" }]}>
              <Text className="gsap-hero-item" style={[styles.heroBlue, { fontSize: isMobile ? 32 : isDesktop ? 54 : 40 }]}>EXPLORE</Text>
              <Text className="gsap-hero-item" style={[styles.heroWhite, { fontSize: isMobile ? 32 : isDesktop ? 54 : 40 }]}>ADVENTURES</Text>

              <Text className="gsap-hero-item" style={[styles.heroDescription, { fontSize: isMobile ? 14 : isDesktop ? 17 : 15, maxWidth: 720 }]}>
                Uncover the magic of hidden trails, towering peaks, and pristine lakes across Pakistan with our expert-guided expeditions.
              </Text>

              <View className="gsap-hero-item" style={[styles.buttonRow, isMobile && { flexWrap: "wrap", gap: 12 }]}>
                <TouchableOpacity className="interactive-btn" style={styles.primaryButton} onPress={() => navigation.navigate("BrowseTrips")}>
                  <Text style={styles.primaryText}>View Destinations</Text>
                </TouchableOpacity>

                <TouchableOpacity className="interactive-btn" style={styles.secondaryButton} onPress={() => navigation.navigate("Gallery")}>
                  <Text style={styles.secondaryText}>View Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ImageBackground>

        {/* ================= SEARCH & FILTERS BAR ================= */}
        <View style={[styles.searchSectionWrapper, { backgroundColor: "#F8FAFC" }]}>
          <View
            style={[
              styles.searchSection,
              {
                maxWidth: contentMaxWidth,
                width: "100%",
                alignSelf: "center",
                paddingHorizontal: paddingHorizontal,
                paddingVertical: isDesktop ? 35 : 20,
              },
            ]}
          >
            <View style={[styles.searchFilterRow, isDesktop ? { flexDirection: "row", justifyContent: "space-between", alignItems: "center" } : { flexDirection: "column", gap: 14 }]}>
              {/* Search Input Box */}
              <View style={[styles.searchBox, isDesktop ? { flex: 1, marginRight: 20 } : { width: "100%", marginBottom: 12 }]}>
                <Ionicons name="search-outline" size={20} color="#64748B" />
                <TextInput
                  placeholder="Search Mountains, Locations, Treks Or Adventures ..."
                  placeholderTextColor="#94A3B8"
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>

              {/* Filter Chips Horizontal Row */}
              <View style={styles.filterChipsRow}>
                {categoryFilters.map((cat) => {
                  const isSelected = activeFilter.toLowerCase() === cat.toLowerCase();
                  let icon = "🗺️";
                  if (cat === "All") icon = "✨";
                  else if (cat.toLowerCase().includes("hik")) icon = "🥾";
                  else if (cat.toLowerCase().includes("camp")) icon = "⛺";
                  else if (cat.toLowerCase().includes("trek") || cat.toLowerCase().includes("mountain")) icon = "⛰️";
                  else if (cat.toLowerCase().includes("nature")) icon = "🌲";
                  else if (cat.toLowerCase().includes("road")) icon = "🚙";
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.filterChip, isSelected && styles.activeFilterChip]}
                      onPress={() => setActiveFilter(cat)}
                    >
                      <Text style={[styles.filterChipText, isSelected && styles.activeFilterText]}>
                        {icon} {cat === "All" ? "All Trips" : cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        {/* ================= CURATED JOURNEYS (Dynamic Cards Grid) ================= */}
        <View style={[styles.curatedSectionWrapper, { backgroundColor: "#FFFFFF" }]}>
          <View
            style={[
              styles.curatedSection,
              {
                maxWidth: contentMaxWidth,
                width: "100%",
                alignSelf: "center",
                paddingHorizontal: paddingHorizontal,
                paddingVertical: isDesktop ? 60 : 40,
              },
            ]}
          >
            <Text style={styles.curatedSmallTitle}>HANDPICKED EXPEDITIONS</Text>
            <Text style={styles.curatedTitle}>CURATED JOURNEYS</Text>

            {/* Cards Grid */}
            {tripsLoading && filteredTrips.length === 0 ? (
              <View style={{ width: "100%", paddingVertical: 60, alignItems: "center", justifyContent: "center" }}>
                <ActivityIndicator size="large" color="#0B5CAD" />
                <Text style={{ marginTop: 16, fontSize: 16, fontWeight: "700", color: "#0B5CAD" }}>
                  Loading Curated Expeditions...
                </Text>
              </View>
            ) : filteredTrips.length === 0 ? (
              <View style={{ width: "100%", paddingVertical: 50, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="compass-outline" size={44} color="#94A3B8" style={{ marginBottom: 12 }} />
                <Text style={{ fontSize: 18, fontWeight: "700", color: "#1E293B", marginBottom: 6 }}>
                  No expeditions found in "{activeFilter}"
                </Text>
                <Text style={{ fontSize: 14, color: "#64748B", marginBottom: 18, textAlign: "center", maxWidth: 440 }}>
                  There are currently no trips assigned to this category. Explore all available adventures below.
                </Text>
                <TouchableOpacity
                  style={{ backgroundColor: "#0B5CAD", paddingHorizontal: 22, paddingVertical: 10, borderRadius: 22 }}
                  onPress={() => setActiveFilter("All")}
                >
                  <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "700" }}>Explore All Trips ({trips.length}) ➔</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={[styles.curatedGrid, { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 35 }]}>
                {paginatedTrips.map((item) => (
                  <View
                    key={item.id}
                    className="gsap-card interactive-card"
                    style={[styles.curatedCard, { width: isDesktop ? "23.5%" : isTablet ? "48%" : "100%", marginBottom: 24 }]}
                  >
                    <View style={styles.cardImageWrapper}>
                      <Image source={resolveAsset(item.imageKey, "hunza.jpg")} style={styles.curatedImage} />
                      {item.badge && (
                        <View style={styles.curatedBadge}>
                          <Text style={styles.curatedBadgeText}>{item.badge}</Text>
                        </View>
                      )}
                      <TouchableOpacity
                        style={styles.heartBtn}
                        onPress={() => toggleWishlist(item)}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name={isWishlisted(item) ? "heart" : "heart-outline"}
                          size={18}
                          color={isWishlisted(item) ? "#EF4444" : "#FFFFFF"}
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.curatedContent}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                        <Text style={styles.curatedLocation}>{item.location}</Text>
                        <Text style={{ fontSize: 11, fontWeight: "800", color: "#0088FF" }}>
                          #{item.tripCode || String(item.id).slice(-4)}
                        </Text>
                      </View>
                      <Text style={styles.curatedCardTitle}>{item.title}</Text>
                      <Text style={styles.curatedDescription} numberOfLines={2}>{item.description}</Text>

                      <View style={styles.curatedDivider} />

                      <View style={styles.curatedBottomRow}>
                        <View>
                          <Text style={styles.curatedMetaLabel}>DURATION</Text>
                          <Text style={styles.curatedMetaValue}>{item.duration}</Text>
                        </View>

                        <View>
                          <Text style={styles.curatedMetaLabel}>DIFFICULTY</Text>
                          <Text style={[styles.curatedMetaValue, { color: item.difficultyColor || "#22C55E" }]}>
                            {item.difficulty}
                          </Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.viewDetailsBtn}
                        onPress={() => navigation.navigate("ViewTrip", { tripId: item.id })}
                      >
                        <Text style={styles.viewDetailsBtnText}>View Details</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* ================= PAGINATION CONTROL (Only shown when trips exceed 1 page) ================= */}
            {totalPages > 1 && (
              <View style={[styles.paginationContainer, isMobile && { gap: 6 }]}>
                {isMobile ? (
                  <>
                    <TouchableOpacity
                      style={[styles.pageArrowBtn, currentPage === 1 && { opacity: 0.4 }]}
                      disabled={currentPage === 1}
                      onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      <Ionicons name="arrow-back" size={14} color="#0F172A" />
                      <Text style={styles.pageArrowText}>Prev</Text>
                    </TouchableOpacity>

                    <View style={styles.activePageBtn}>
                      <Text style={styles.activePageText}>{currentPage}</Text>
                    </View>

                    <Text style={{ color: "#64748B", fontSize: 13, marginHorizontal: 4, fontWeight: "600" }}>
                      of {totalPages}
                    </Text>

                    <TouchableOpacity
                      style={[styles.pageArrowBtn, currentPage === totalPages && { opacity: 0.4 }]}
                      disabled={currentPage === totalPages}
                      onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      <Text style={styles.pageArrowText}>Next</Text>
                      <Ionicons name="arrow-forward" size={14} color="#0F172A" />
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      style={[styles.pageArrowBtn, currentPage === 1 && { opacity: 0.4 }]}
                      disabled={currentPage === 1}
                      onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      <Ionicons name="arrow-back" size={16} color="#0F172A" />
                      <Text style={styles.pageArrowText}>Previous</Text>
                    </TouchableOpacity>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      const isActive = page === currentPage;
                      return (
                        <TouchableOpacity
                          key={page}
                          style={isActive ? styles.activePageBtn : styles.pageNumberBtn}
                          onPress={() => setCurrentPage(page)}
                        >
                          <Text style={isActive ? styles.activePageText : styles.pageNumberText}>
                            {page}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}

                    <TouchableOpacity
                      style={[styles.pageArrowBtn, currentPage === totalPages && { opacity: 0.4 }]}
                      disabled={currentPage === totalPages}
                      onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      <Text style={styles.pageArrowText}>Next</Text>
                      <Ionicons name="arrow-forward" size={16} color="#0F172A" />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}
          </View>
        </View>

        {/* ================= POPULAR HUBS (3 Destination Cards Grid) ================= */}
        <View style={[styles.popularSectionWrapper, { backgroundColor: "#F7FAFD" }]}>
          <View
            style={[
              styles.popularSection,
              {
                maxWidth: contentMaxWidth,
                width: "100%",
                alignSelf: "center",
                paddingHorizontal: paddingHorizontal,
                paddingVertical: isDesktop ? 80 : 50,
              },
            ]}
          >
            <Text style={styles.popularSmallTitle}>POPULAR DESTINATIONS</Text>
            <Text style={styles.popularTitle}>POPULAR HUBS</Text>
            <Text style={styles.popularDescription}>
              Discover handpicked destination hubs crafted for explorers seeking unforgettable experiences.
            </Text>

            {/* 3 Destination Cards Grid */}
            <View style={[styles.popularGrid, { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 35 }]}>
              {popularHubTrips.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  className="gsap-card interactive-card"
                  style={[styles.popularCard, { width: isDesktop ? "31.5%" : isTablet ? "48%" : "100%", marginBottom: 24 }]}
                  onPress={() => navigation.navigate("ViewTrip", { tripId: item.id })}
                >
                  <ImageBackground
                    source={resolveAsset(item.imageKey || item.image, "hub1.jpg")}
                    style={styles.popularCardBg}
                    imageStyle={{ borderRadius: 20 }}
                  >
                    <View style={styles.popularOverlay}>
                      {item.badge ? (
                        <View style={styles.popularBadge}>
                          <Text style={styles.popularBadgeText}>{item.badge}</Text>
                        </View>
                      ) : null}

                      <View style={styles.popularCardBottom}>
                        <Text style={styles.popularCardTitle}>{item.title}</Text>
                        <Text style={styles.popularCardDesc} numberOfLines={2}>{item.description}</Text>

                        <View style={styles.popularFooterRow}>
                          <View style={styles.footerInfoItem}>
                            <Text style={styles.footerIcon}>🕒</Text>
                            <Text style={styles.footerInfoText}>{item.duration}</Text>
                          </View>
                          <View style={styles.footerInfoItem}>
                            <Text style={styles.footerIcon}>⛰️</Text>
                            <Text style={styles.footerInfoText}>{item.difficulty}</Text>
                          </View>
                          <Text style={styles.popularPriceText}>{item.price}</Text>
                        </View>
                      </View>
                    </View>
                  </ImageBackground>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* ================= NEWSLETTER CARD SECTION (Stay Tuned) ================= */}
        <View style={[styles.newsletterSectionWrapper, { backgroundColor: "#FFFFFF", paddingVertical: isDesktop ? 60 : 30 }]}>
          <View style={{ maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: paddingHorizontal }}>
            <ImageBackground
              source={require("../../assets/adventure-bg.jpg")}
              style={styles.newsletterBg}
              imageStyle={{ borderRadius: 28 }}
            >
              <View style={styles.newsletterOverlay}>
                <View style={{ alignItems: "center", paddingVertical: isDesktop ? 60 : 40, paddingHorizontal: 24 }}>
                  <View style={styles.stayTunedBadge}>
                    <Text style={styles.stayTunedBadgeText}>STAY TUNED</Text>
                  </View>

                  <Text style={[styles.newsTitle, { fontSize: isDesktop ? 44 : 28, textAlign: "center" }]}>
                    YOUR NEXT ADVENTURE <Text style={styles.blueItalicLight}>AWAITS</Text>
                  </Text>

                  <Text style={[styles.newsDescription, { fontSize: isDesktop ? 16 : 14, textAlign: "center", maxWidth: 680 }]}>
                    Join our community of explorers and discover breathtaking destinations, unforgettable experiences and adventures that create memories for a lifetime.
                  </Text>

                  {/* WhatsApp Direct Action Button */}
                  <TouchableOpacity
                    style={[styles.newsWhatsAppBtn, { marginTop: isDesktop ? 30 : 20 }]}
                    onPress={handleOpenWhatsAppChat}
                    activeOpacity={0.85}
                  >
                    <Ionicons name="logo-whatsapp" size={22} color="#FFFFFF" />
                    <Text style={styles.newsWhatsAppBtnText}>Chat with Us on WhatsApp</Text>
                  </TouchableOpacity>

                  <Text style={styles.smallText}>Instant booking & trip updates directly on WhatsApp</Text>
                </View>
              </View>
            </ImageBackground>
          </View>
        </View>

        {/* ================= FOOTER ================= */}
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  hero: {
    width: "100%",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },

  heroContent: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 40,
  },

  heroBlue: {
    color: "#38BDF8",
    fontWeight: "900",
    fontStyle: "italic",
    letterSpacing: 1,
  },

  heroWhite: {
    color: "#FFFFFF",
    fontWeight: "900",
    letterSpacing: 1,
    marginTop: 2,
  },

  heroDescription: {
    color: "#F1F5F9",
    marginTop: 18,
    lineHeight: 26,
  },

  buttonRow: {
    flexDirection: "row",
    marginTop: 35,
    gap: 16,
  },

  primaryButton: {
    backgroundColor: "#0088FF",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
    cursor: "pointer",
    elevation: 4,
  },

  primaryText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  secondaryButton: {
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    cursor: "pointer",
  },

  secondaryText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  /* SEARCH & FILTERS */
  searchSectionWrapper: {},

  searchSection: {},

  searchFilterRow: {
    flexDirection: "column",
    gap: 16,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },

  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: "#0F172A",
  },

  filterChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#0F172A",
    cursor: "pointer",
  },

  activeFilterChip: {
    backgroundColor: "#0088FF",
  },

  filterChipText: {
    color: "#E2E8F0",
    fontSize: 13,
    fontWeight: "600",
  },

  activeFilterText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  /* CURATED JOURNEYS GRID */
  curatedSectionWrapper: {},

  curatedSection: {},

  curatedSmallTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B5CAD",
    letterSpacing: 1.5,
  },

  curatedTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 6,
  },

  curatedGrid: {
    marginTop: 20,
  },

  curatedCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },

  cardImageWrapper: {
    width: "100%",
    height: 200,
    position: "relative",
  },

  curatedImage: {
    width: "100%",
    height: "100%",
  },

  curatedBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    backgroundColor: "#0088FF",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
  },

  curatedBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },

  heartBtn: {
    position: "absolute",
    top: 14,
    left: 14,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    borderRadius: 18,
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
    cursor: "pointer",
  },

  curatedContent: {
    padding: 20,
  },

  curatedLocation: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0B5CAD",
    letterSpacing: 1,
    marginBottom: 4,
  },

  curatedCardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },

  curatedDescription: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
  },

  curatedDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 14,
  },

  curatedBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  curatedMetaLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#94A3B8",
    letterSpacing: 1,
  },

  curatedMetaValue: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 2,
  },

  viewDetailsBtn: {
    backgroundColor: "#EFF6FF",
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: "center",
    cursor: "pointer",
  },

  viewDetailsBtnText: {
    color: "#0B5CAD",
    fontSize: 14,
    fontWeight: "700",
  },

  /* PAGINATION */
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
    gap: 8,
  },

  pageArrowBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    cursor: "pointer",
    gap: 6,
  },

  pageArrowText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },

  activePageBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#0088FF",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
  },

  activePageText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  pageNumberBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
  },

  pageNumberText: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "600",
  },

  pageDotsText: {
    fontSize: 14,
    color: "#94A3B8",
    letterSpacing: 2,
    marginHorizontal: 4,
  },

  /* POPULAR HUBS */
  popularSectionWrapper: {},

  popularSection: {},

  popularSmallTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B5CAD",
    letterSpacing: 1.5,
  },

  popularTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 6,
  },

  popularDescription: {
    fontSize: 16,
    color: "#64748B",
    marginTop: 8,
    lineHeight: 26,
    maxWidth: 750,
  },

  popularGrid: {
    marginTop: 20,
  },

  popularCard: {
    width: "100%",
    height: 360,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 20,
    elevation: 6,
    cursor: "pointer",
  },

  popularCardBg: {
    width: "100%",
    height: "100%",
  },

  popularOverlay: {
    flex: 1,
    justifyContent: "space-between",
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },

  popularBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#0088FF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
  },

  popularBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  popularCardBottom: {},

  popularCardTitle: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
  },

  popularCardDesc: {
    color: "#CBD5E1",
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },

  popularFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
  },

  footerInfoItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  footerIcon: {
    marginRight: 6,
    fontSize: 14,
  },

  footerInfoText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  popularPriceText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },

  exploreMoreBtn: {
    backgroundColor: "#0088FF",
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 28,
    cursor: "pointer",
  },

  exploreMoreBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  /* NEWSLETTER CARD */
  newsletterBg: {
    width: "100%",
    overflow: "hidden",
    borderRadius: 28,
  },

  newsletterOverlay: {
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    borderRadius: 28,
  },

  stayTunedBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    marginBottom: 16,
  },

  stayTunedBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  newsTitle: {
    color: "#FFFFFF",
    fontWeight: "900",
    lineHeight: 52,
  },

  blueItalicLight: {
    color: "#38BDF8",
    fontStyle: "italic",
  },

  newsDescription: {
    color: "#CBD5E1",
    marginTop: 14,
    lineHeight: 24,
  },

  subscribeContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderRadius: 30,
    padding: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },

  subscribeContainerMobile: {
    flexDirection: "column",
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
  },

  emailInput: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 12,
    color: "#FFFFFF",
    fontSize: 15,
  },

  emailInputMobile: {
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    height: 52,
    marginBottom: 12,
  },

  subscribeButton: {
    backgroundColor: "#0088FF",
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
  },

  subscribeButtonMobile: {
    width: "100%",
    height: 52,
  },

  subscribeButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },

  smallText: {
    color: "#94A3B8",
    fontSize: 13,
    marginTop: 14,
  },

  newsWhatsAppBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#22C55E",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 30,
    gap: 10,
    elevation: 5,
    cursor: "pointer",
  },

  newsWhatsAppBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  startExploringBtn: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 28,
    cursor: "pointer",
    elevation: 4,
  },

  startExploringBtnText: {
    color: "#0F172A",
    fontSize: 16,
    fontWeight: "700",
  },
});
