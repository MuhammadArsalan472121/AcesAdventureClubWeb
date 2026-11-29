import Ionicons from "@expo/vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { resolveAsset, useData } from "../context/DataContext";
import useResponsive from "../hooks/useResponsive";
import { animateCards, animateHero, animateSection } from "../utils/animations";

const { height, width } = Dimensions.get("window");

export default function ViewTripScreen({ route }) {
  const navigation = useNavigation();
  const tripId = route?.params?.tripId;
  const { trips, gallery = [] } = useData();
  const [galleryRefreshSeed, setGalleryRefreshSeed] = useState(0);
  const publishedTrips = (trips || []).filter((t) => t.status !== "DRAFT");
  const currentTrip = (trips || []).find((t) => t.id === tripId) || publishedTrips[0] || (trips || [])[0] || {
    title: "Hunza Explorer",
    badge: "Featured",
    duration: "5 Days",
    difficulty: "Moderate",
    location: "Gilgit-Baltistan",
    price: "PKR 40,000",
    description: "Experience the breathtaking beauty of Pakistan's northern mountain valleys, ancient forts, and rich alpine culture.",
    imageKey: "tripHero.jpg",
  };

  const {
    isMobile,
    isDesktop,
    isTablet,
    isLargeDesktop,
    contentMaxWidth,
    paddingHorizontal,
  } = useResponsive();

  // GSAP entrance animations on mount
  useEffect(() => {
    animateHero(".gsap-trip-hero");
    const t = setTimeout(() => {
      animateCards(".gsap-trip-card");
      animateSection(".gsap-trip-section");
    }, 350);
    return () => clearTimeout(t);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ================= HERO SECTION ================= */}
        <ImageBackground
          source={resolveAsset(currentTrip.imageKey, "tripHero.jpg")}
          style={[styles.hero, { height: isDesktop ? 680 : height * 0.88 }]}
          resizeMode="cover"
        >
          <View className="gsap-trip-hero" style={[styles.overlay, { paddingHorizontal: paddingHorizontal }]}>
            <Header />

            <View style={[styles.heroContent, { maxWidth: contentMaxWidth, width: "100%", alignSelf: "center" }]}>
              {currentTrip.badge ? (
                <View style={styles.heroBadge}>
                  <Text style={styles.heroBadgeText}>
                    • {currentTrip.tripCode ? `TRIP #${currentTrip.tripCode} • ` : ""}
                    {currentTrip.title.toUpperCase()} • {currentTrip.badge.toUpperCase()} •
                  </Text>
                </View>
              ) : currentTrip.tripCode ? (
                <View style={styles.heroBadge}>
                  <Text style={styles.heroBadgeText}>• TRIP #{currentTrip.tripCode} •</Text>
                </View>
              ) : null}

              <Text style={[styles.heroTitle, { fontSize: isDesktop ? 54 : 34 }]}>
                {currentTrip.title.toUpperCase()}
              </Text>

              <Text style={[styles.heroDescription, { fontSize: isDesktop ? 17 : 15, maxWidth: 750 }]}>
                {currentTrip.description}
              </Text>

              {/* Translucent Info Cards Row */}
              <View style={[styles.infoRow, isDesktop ? { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 24 } : { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 20 }]}>
                <View style={[styles.infoCard, isDesktop ? { width: (currentTrip.tripStartDate || currentTrip.tripEndDate) ? "31%" : "23%" } : { width: isTablet ? "48%" : "100%" }]}>
                  <Ionicons name="time-outline" size={18} color="#38BDF8" />
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.infoLabel}>DURATION</Text>
                    <Text style={styles.infoValue}>{currentTrip.duration || "N/A"}</Text>
                  </View>
                </View>

                <View style={[styles.infoCard, isDesktop ? { width: (currentTrip.tripStartDate || currentTrip.tripEndDate) ? "31%" : "23%" } : { width: isTablet ? "48%" : "100%" }]}>
                  <Ionicons name="speedometer-outline" size={18} color="#38BDF8" />
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.infoLabel}>DIFFICULTY</Text>
                    <Text style={styles.infoValue}>{currentTrip.difficulty || "Moderate"}</Text>
                  </View>
                </View>

                <View style={[styles.infoCard, isDesktop ? { width: (currentTrip.tripStartDate || currentTrip.tripEndDate) ? "31%" : "23%" } : { width: isTablet ? "48%" : "100%" }]}>
                  <Ionicons name="location-outline" size={18} color="#38BDF8" />
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.infoLabel}>LOCATION</Text>
                    <Text style={styles.infoValue}>{currentTrip.location || "Pakistan"}</Text>
                  </View>
                </View>

                <View style={[styles.infoCard, isDesktop ? { width: (currentTrip.tripStartDate || currentTrip.tripEndDate) ? "31%" : "23%" } : { width: isTablet ? "48%" : "100%" }]}>
                  <Ionicons name="pricetag-outline" size={18} color="#38BDF8" />
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.infoLabel}>PRICE</Text>
                    <Text style={styles.infoValue}>{currentTrip.price || "PKR 0"} / person</Text>
                  </View>
                </View>

                {currentTrip.tripStartDate ? (
                  <View style={[styles.infoCard, isDesktop ? { width: "31%" } : { width: isTablet ? "48%" : "100%" }]}>
                    <Ionicons name="calendar-outline" size={18} color="#38BDF8" />
                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.infoLabel}>START DATE</Text>
                      <Text style={styles.infoValue}>{currentTrip.tripStartDate}</Text>
                    </View>
                  </View>
                ) : null}

                {currentTrip.tripEndDate ? (
                  <View style={[styles.infoCard, isDesktop ? { width: "31%" } : { width: isTablet ? "48%" : "100%" }]}>
                    <Ionicons name="flag-outline" size={18} color="#38BDF8" />
                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.infoLabel}>END DATE</Text>
                      <Text style={styles.infoValue}>{currentTrip.tripEndDate}</Text>
                    </View>
                  </View>
                ) : null}
              </View>

              {/* Action Button */}
              <View style={{ marginTop: 30, alignItems: isDesktop || isTablet ? "flex-start" : "stretch" }}>
                <TouchableOpacity style={[styles.bookNowBtn, !isDesktop && !isTablet && { width: "100%", alignItems: "center" }]} onPress={() => navigation.navigate("Contact")}>
                  <Text style={styles.bookNowBtnText}>BOOK NOW ➔</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ImageBackground>

        {/* ================= ABOUT THIS ADVENTURE (2-Column Desktop Layout) ================= */}
        <View style={[styles.aboutSectionWrapper, { backgroundColor: "#FFFFFF" }]}>
          <View
            style={[
              styles.aboutSection,
              {
                maxWidth: contentMaxWidth,
                width: "100%",
                alignSelf: "center",
                paddingHorizontal: paddingHorizontal,
                paddingVertical: isDesktop ? 80 : 50,
                flexDirection: isDesktop ? "row" : "column",
                justifyContent: "space-between",
                alignItems: "center",
              },
            ]}
          >
            {/* Left Column (Text Content) */}
            <View style={{ flex: isDesktop ? 1 : undefined, maxWidth: isDesktop ? 620 : "100%", marginRight: isDesktop ? 40 : 0 }}>
              <Text style={styles.aboutSmallTitle}>FULL EXPERIENCE</Text>
              <Text style={styles.aboutTitle}>About {currentTrip.title}</Text>

              {(currentTrip.aboutText || currentTrip.description || "")
                .split("\n\n")
                .map((paragraph, index) => (
                  <Text key={index} style={styles.aboutParagraph}>
                    {paragraph}
                  </Text>
                ))}

              <TouchableOpacity style={styles.learnMoreBtn} onPress={() => navigation.navigate("Contact")}>
                <Text style={styles.learnMoreBtnText}>Inquire About Trip</Text>
              </TouchableOpacity>
            </View>

            {/* Right Column (Featured Image) */}
            <View style={{ flex: isDesktop ? 1 : undefined, width: "100%", maxWidth: isDesktop ? 580 : "100%", marginTop: isDesktop ? 0 : 35 }}>
              <Image source={resolveAsset(currentTrip.aboutImageKey || currentTrip.imageKey, "aboutTrip.jpg")} style={styles.aboutImage} />
            </View>
          </View>
        </View>

        {/* ================= ADDITIONAL SERVICES (Show only selected services) ================= */}
        {Array.isArray(currentTrip.additionalServices) && currentTrip.additionalServices.length > 0 && (
          <View style={[styles.servicesSectionWrapper, { backgroundColor: "#FFFFFF", paddingBottom: isDesktop ? 60 : 35 }]}>
            <View style={{ maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: paddingHorizontal }}>
              <View style={styles.servicesContainer}>
                <View style={{ marginBottom: 20 }}>
                  <Text style={styles.aboutSmallTitle}>INCLUDED ADD-ONS</Text>
                  <Text style={[styles.aboutTitle, { fontSize: isDesktop ? 30 : 24, marginBottom: 8 }]}>Additional Services Included</Text>
                  <Text style={{ fontSize: 14, color: "#64748B" }}>
                    The following specialized services are provided for this expedition:
                  </Text>
                </View>

                <View style={styles.servicesGrid}>
                  {currentTrip.additionalServices.map((service, idx) => {
                    const SERVICE_META = {
                      "Photography": { icon: "camera-outline", desc: "Professional photography & captured memories." },
                      "Tour Guide": { icon: "person-outline", desc: "Expert local guide leading the trails." },
                      "Music": { icon: "musical-notes-outline", desc: "Evening campfire music & entertainment." },
                      "Luxury Transport": { icon: "bus-outline", desc: "Comfortable air-conditioned transport." },
                      "First Aid Kit": { icon: "medkit-outline", desc: "Comprehensive on-trail medical emergency kit." },
                      "Breakfast": { icon: "cafe-outline", desc: "Fresh organic daily morning breakfast." },
                      "Lunch": { icon: "restaurant-outline", desc: "Energizing mid-day lunch & snacks." },
                      "Dinner": { icon: "flame-outline", desc: "Hearty traditional evening dinner." },
                      "Entry Tickets": { icon: "ticket-outline", desc: "All park and heritage site entrance fees." },
                      "Fun Rides Tickets": { icon: "boat-outline", desc: "Boating, chairlift & attraction passes." },
                    };
                    const meta = SERVICE_META[service] || { icon: "checkmark-circle-outline", desc: "Included expedition service." };

                    return (
                      <View key={idx} style={[styles.serviceCard, isDesktop ? { width: "31%" } : { width: isTablet ? "48%" : "100%" }]}>
                        <View style={styles.serviceIconWrap}>
                          <Ionicons name={meta.icon} size={22} color="#0B5CAD" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.serviceCardTitle}>{service}</Text>
                          <Text style={styles.serviceCardDesc}>{meta.desc}</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>
        )}

        {/* ================= EXCLUSIVE FEATURES (Dark Navy Container Card) ================= */}
        <View style={[styles.featuresSectionWrapper, { backgroundColor: "#F8FAFC", paddingVertical: isDesktop ? 60 : 30 }]}>
          <View style={{ maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: paddingHorizontal }}>
            <View style={styles.featuresDarkCard}>
              <View style={{ alignItems: "center", marginBottom: 35 }}>
                <Text style={styles.featuresSmallTitle}>WHAT IS INCLUDED</Text>
                <Text style={styles.featuresTitle}>Exclusive Features</Text>
              </View>

              {/* 4 Feature Cards Grid */}
              <View style={[styles.featuresGrid, isDesktop && { flexDirection: "row", justifyContent: "space-between" }]}>
                {[
                  {
                    title: "Luxury Transport",
                    desc: "Comfortable air-conditioned transport for a smooth and relaxing journey.",
                    icon: "bus-outline",
                  },
                  {
                    title: "Delicious Dinner",
                    desc: "Freshly prepared hearty traditional dinner and refreshments included.",
                    icon: "restaurant-outline",
                  },
                  {
                    title: "Bonfire",
                    desc: "Evening campfire music, storytelling, and warm outdoor gathering.",
                    icon: "bonfire-outline",
                  },
                  {
                    title: "Adventure Activities",
                    desc: "Exciting nature hikes, pipeline treks, sightseeing, and fun excursions.",
                    icon: "trail-sign-outline",
                  },
                ].map((feat, idx) => {
                  return (
                    <View key={idx} style={[styles.featureCardItem, isDesktop && { width: "23.5%", marginBottom: 0 }]}>
                      <View style={styles.featureIconCircle}>
                        <Ionicons name={feat.icon} size={24} color="#0B5CAD" />
                      </View>
                      <Text style={styles.featureCardHeading}>{feat.title}</Text>
                      <Text style={styles.featureCardText}>{feat.desc}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        {/* ================= ADVENTURE TIMELINE (Vertical Step-by-Step Layout) ================= */}
        <View style={[styles.itinerarySectionWrapper, { backgroundColor: "#FFFFFF" }]}>
          <View
            style={[
              styles.itinerarySection,
              {
                maxWidth: contentMaxWidth,
                width: "100%",
                alignSelf: "center",
                paddingHorizontal: paddingHorizontal,
                paddingVertical: isDesktop ? 80 : 50,
              },
            ]}
          >
            <View style={{ alignItems: "center", marginBottom: 45 }}>
              <Text style={styles.itinerarySmallTitle}>DAY BY DAY PLAN</Text>
              <Text style={styles.itineraryMainTitle}>Adventure Timeline</Text>
            </View>

            {/* Timeline Steps (Ultra-Compact Zigzag Route with Location Pins) */}
            <View style={styles.timelineContainer}>
              {(() => {
                const renderZigzagStop = (item, idx, totalCount) => {
                  const isFirst = idx === 0;
                  const isLast = idx === totalCount - 1;
                  const isEven = idx % 2 === 1; // 0 = Left, 1 = Right, 2 = Left, 3 = Right...
                  const title = item.name || item.title || `Destination Stop ${idx + 1}`;
                  const time = item.time || "";
                  const stepLabel = item.day || (isFirst ? "START" : isLast ? "RETURN" : `STOP ${idx + 1}`);
                  const aboutText = item.aboutSpot || item.about || (
                    title.includes("Departure") || title.includes("6:00 AM")
                      ? "Luxury AC Transport • Designated Pickup Point"
                      : title.includes("Return") || title.includes("8:00 PM")
                      ? "Safe Return Journey • Trip Conclusion"
                      : title.includes("Tunnel")
                      ? "Historic 1891 Tunnel • Iconic Walking Spot"
                      : title.includes("Pipeline") || title.includes("Track") || title.includes("Trek")
                      ? "Scenic 4km Pine Trail • Moderate Nature Walk"
                      : title.includes("Ayubia")
                      ? "Chairlift • High Altitude Forest Trails • 8,000 ft"
                      : title.includes("Nathia")
                      ? "Vibrant Bazaar • Mountain Viewpoints & Local Cuisine"
                      : title.includes("Dunga")
                      ? "Pine Valley Vistas • Quiet Alpine Atmosphere"
                      : title.includes("Wonderland") || title.includes("Park")
                      ? "Outdoor Activities • Musical Gathering & Vistas"
                      : "Scenic Natural Landmark • Photography & Trail Stop"
                  );

                  const cardContent = (
                    <View style={styles.zigzagCard}>
                      {/* Top Row: Pin Icon + Title + Time / Step Badge */}
                      <View style={styles.zigzagCardTopRow}>
                        <View style={{ flexDirection: "row", alignItems: "center", flex: 1, marginRight: 8 }}>
                          <Ionicons
                            name={isFirst ? "flag" : isLast ? "checkmark-circle" : "location-sharp"}
                            size={14}
                            color={isFirst ? "#0284C7" : isLast ? "#16A34A" : "#0B5CAD"}
                            style={{ marginRight: 6 }}
                          />
                          <Text style={styles.zigzagCardTitle} numberOfLines={1}>{title}</Text>
                        </View>

                        <View style={styles.zigzagBadgeGroup}>
                          <View style={[styles.zigzagStepPill, isFirst && styles.stepBadgeStart, isLast && styles.stepBadgeEnd]}>
                            <Text style={[styles.zigzagStepPillText, isFirst && { color: "#0284C7" }, isLast && { color: "#16A34A" }]}>
                              {stepLabel}
                            </Text>
                          </View>
                          {time ? (
                            <View style={styles.zigzagTimeBadge}>
                              <Ionicons name="time-outline" size={10} color="#0B5CAD" style={{ marginRight: 3 }} />
                              <Text style={styles.zigzagTimeBadgeText}>{time}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>

                      {/* Bottom Row: About Highlight Info Pill */}
                      <View style={styles.zigzagAboutRow}>
                        <View style={styles.zigzagAboutPill}>
                          <Ionicons name="sparkles-outline" size={11} color="#0284C7" style={{ marginRight: 4 }} />
                          <Text style={styles.zigzagAboutPillText} numberOfLines={1}>
                            {aboutText}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );

                  const pinNode = (
                    <View style={styles.zigzagNodeCol}>
                      <View style={[styles.zigzagSpineLine, isFirst && { opacity: 0 }]} />
                      <View style={[styles.zigzagPinCircle, isFirst && styles.pinCircleStart, isLast && styles.pinCircleEnd]}>
                        <Text style={styles.zigzagPinNum}>{idx + 1}</Text>
                      </View>
                      <View style={[styles.zigzagSpineLine, isLast && { opacity: 0 }]} />
                    </View>
                  );

                  if (isMobile) {
                    // Mobile phones: Left compact rail + Right compact card
                    return (
                      <View key={idx} style={styles.zigzagMobileRow}>
                        {pinNode}
                        <View style={{ flex: 1, paddingLeft: 10 }}>
                          {cardContent}
                        </View>
                      </View>
                    );
                  }

                  // Tablet / Laptop / Desktop: True Alternating Zigzag!
                  return (
                    <View key={idx} style={styles.zigzagDesktopRow}>
                      {/* Left Column */}
                      <View style={[styles.zigzagSideCol, { paddingRight: 18, alignItems: "flex-end" }]}>
                        {!isEven ? cardContent : null}
                      </View>

                      {/* Center Node */}
                      {pinNode}

                      {/* Right Column */}
                      <View style={[styles.zigzagSideCol, { paddingLeft: 18, alignItems: "flex-start" }]}>
                        {isEven ? cardContent : null}
                      </View>
                    </View>
                  );
                };

                // If trip has multi-day itineraryDays array
                if (Array.isArray(currentTrip.itineraryDays) && currentTrip.itineraryDays.length > 0) {
                  return currentTrip.itineraryDays.map((dayPlan, dayIdx) => (
                    <View key={dayIdx} style={styles.dayGroupContainer}>
                      <View style={styles.dayHeaderBar}>
                        <View style={styles.dayBadgePill}>
                          <Text style={styles.dayBadgePillText}>{dayPlan.dayLabel || `DAY ${dayIdx + 1}`}</Text>
                        </View>
                        <View style={styles.dayHeaderTimes}>
                          {dayPlan.departureTime ? (
                            <View style={styles.timeTag}>
                              <Ionicons name="time-outline" size={14} color="#0B5CAD" style={{ marginRight: 4 }} />
                              <Text style={styles.timeTagText}>Departure: {dayPlan.departureTime}</Text>
                            </View>
                          ) : null}
                          {dayPlan.returnTime ? (
                            <View style={[styles.timeTag, { backgroundColor: "#ECFDF5", borderColor: "#A7F3D0" }]}>
                              <Ionicons name="flag-outline" size={14} color="#059669" style={{ marginRight: 4 }} />
                              <Text style={[styles.timeTagText, { color: "#065F46" }]}>Return: {dayPlan.returnTime}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>

                      {/* Destinations within this day */}
                      <View style={{ marginTop: 16 }}>
                        {Array.isArray(dayPlan.destinations) && dayPlan.destinations.length > 0 ? (
                          dayPlan.destinations.map((dest, destIdx) =>
                            renderZigzagStop(dest, destIdx, dayPlan.destinations.length)
                          )
                        ) : (
                          <Text style={{ color: "#94A3B8", fontStyle: "italic", textAlign: "center", marginVertical: 10 }}>
                            No destinations listed for this day.
                          </Text>
                        )}
                      </View>
                    </View>
                  ));
                }

                // Fallback to currentTrip.itinerary or default Galiyat / 1-day itinerary
                const items = Array.isArray(currentTrip.itinerary) && currentTrip.itinerary.length > 0
                  ? currentTrip.itinerary
                  : [
                    { day: "DEPARTURE", time: "6:00 AM", title: "6:00 AM – Departure", desc: "Departure from meeting pickup point with luxury air-conditioned transport.", about: "Pickup Point • Islamabad / Rawalpindi" },
                    { day: "STOP 1", time: "Ayubia", title: "Ayubia National Park", desc: "Arrival at picturesque Ayubia hills and pine forest trails.", about: "Chairlift • Pine Trails • 8,000 ft" },
                    { day: "STOP 2", time: "Tunnel", title: "Ayubia Tunnel", desc: "Walking through the iconic historic Ayubia mountain tunnel.", about: "Historic Heritage • Photo Walk" },
                    { day: "STOP 3", time: "Trek", title: "Pipeline Track", desc: "Scenic nature trek along the famous Ayubia to Dunga Gali pipeline trail.", about: "4 km Nature Trail • Bird Watching" },
                    { day: "STOP 4", time: "Dunga Gali", title: "Dunga Gali", desc: "Explore peaceful pine walks and panoramic pine valley views.", about: "Pine Valleys • Fresh Mountain Air" },
                    { day: "STOP 5", time: "Nathia Gali", title: "Nathia Gali", desc: "Visit vibrant Nathia Gali bazaar, pine trails, and majestic viewpoints.", about: "Bazaar • Local Cuisine • Miranjani Base" },
                    { day: "STOP 6", time: "Amusement", title: "Wonderland Park", desc: "Fun activities, sightseeing, music, and bonfire gathering at the park.", about: "Adventure Sports • Bonfire Gathering" },
                    { day: "RETURN", time: "8:00 PM", title: "8:00 PM – Return", desc: "Safe arrival and return journey concluding an unforgettable adventure.", about: "Safe Arrival • Conclusion" },
                  ];

                return items.map((item, idx) => renderZigzagStop(item, idx, items.length));
              })()}
            </View>
          </View>
        </View>

        {/* ================= CAPTURED MOMENTS (Photo Collage Grid + Button) ================= */}
        <View style={[styles.gallerySectionWrapper, { backgroundColor: "#F7FAFD" }]}>
          <View
            style={[
              styles.gallerySection,
              {
                maxWidth: contentMaxWidth,
                width: "100%",
                alignSelf: "center",
                paddingHorizontal: paddingHorizontal,
                paddingVertical: isDesktop ? 80 : 50,
              },
            ]}
          >
            {/* Header Row */}
            <View style={[styles.galleryHeaderRow, isDesktop && { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 35 }]}>
              <View>
                <Text style={styles.gallerySmallTitle}>GALLERY</Text>
                <Text style={styles.galleryTitle}>Captured Moments</Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <TouchableOpacity
                  style={styles.refreshGalleryBtn}
                  onPress={() => setGalleryRefreshSeed(Date.now())}
                  activeOpacity={0.8}
                >
                  <Ionicons name="refresh-outline" size={16} color="#0B5CAD" style={{ marginRight: 6 }} />
                  <Text style={styles.refreshGalleryBtnText}>Refresh Photos</Text>
                </TouchableOpacity>

                {isDesktop && (
                  <TouchableOpacity
                    style={styles.viewPhotosBtn}
                    onPress={() =>
                      navigation.navigate("Gallery", {
                        tripId: currentTrip.id,
                        tripTitle: currentTrip.title,
                        filter: currentTrip.title,
                      })
                    }
                  >
                    <Text style={styles.viewPhotosBtnText}>VIEW ALL PHOTOS ➔</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Collage Grid or Clean Empty State */}
            {(() => {
              // 1. Check if admin configured individual capture moments in the trip
              const customM1 = currentTrip.captureMoment1;
              const customM2 = currentTrip.captureMoment2;
              const customM3 = currentTrip.captureMoment3;

              // 2. Select randomly from available uploaded gallery images
              const availableGallery = Array.isArray(gallery) && gallery.length > 0 ? gallery : [];

              if (!customM1 && !customM2 && !customM3 && availableGallery.length === 0) {
                return (
                  <View style={styles.tripGalleryEmptyBox}>
                    <Ionicons name="images-outline" size={42} color="#94A3B8" style={{ marginBottom: 12 }} />
                    <Text style={styles.tripGalleryEmptyTitle}>No photos uploaded yet</Text>
                    <Text style={styles.tripGalleryEmptySub}>
                      Photos from the gallery or images configured by Admin will appear here.
                    </Text>
                    <TouchableOpacity
                      style={styles.tripGalleryEmptyBtn}
                      onPress={() => navigation.navigate("Gallery")}
                    >
                      <Text style={styles.tripGalleryEmptyBtnText}>Explore Full Gallery ➔</Text>
                    </TouchableOpacity>
                  </View>
                );
              }

              // Random selection helper seeded by galleryRefreshSeed
              const shuffled = [...availableGallery].sort(() => 0.5 - Math.random());
              const g1 = shuffled[0]?.imageKey;
              const g2 = (shuffled[1] || shuffled[0])?.imageKey;
              const g3 = (shuffled[2] || shuffled[1] || shuffled[0])?.imageKey;
              const g4 = (shuffled[3] || shuffled[0])?.imageKey;

              const img1 = customM1 || g1 || currentTrip.imageKey || "hunza.jpg";
              const img2 = customM2 || g2 || "hub2.jpg";
              const img3 = customM3 || g3 || "hub3.jpg";
              const img4 = g4 || "featured3.jpg";

              return (
                <View style={[styles.collageGrid, isDesktop && { flexDirection: "row", justifyContent: "space-between" }]}>
                  {/* Left Tall Image */}
                  <View style={[styles.tallImageWrapper, isDesktop && { width: "48%" }]}>
                    <Image source={resolveAsset(img1, currentTrip.imageKey || "hunza.jpg")} style={styles.tallImage} />
                  </View>

                  {/* Right 2x2 Image Grid */}
                  <View style={[styles.rightImagesCol, isDesktop && { width: "49%" }]}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 16 }}>
                      <Image source={resolveAsset(img2, "hub2.jpg")} style={styles.gridSquareImage} />
                      <Image source={resolveAsset(img3, "hub3.jpg")} style={styles.gridSquareImage} />
                    </View>
                    <Image source={resolveAsset(img4, "featured3.jpg")} style={styles.gridWideImage} />
                  </View>
                </View>
              );
            })()}

            {!isDesktop && (
              <View style={{ marginTop: 24, alignItems: "center" }}>
                <TouchableOpacity
                  style={[styles.viewPhotosBtn, { width: "100%", alignItems: "center" }]}
                  onPress={() =>
                    navigation.navigate("Gallery", {
                      tripId: currentTrip.id,
                      tripTitle: currentTrip.title,
                      filter: currentTrip.title,
                    })
                  }
                >
                  <Text style={styles.viewPhotosBtnText}>VIEW ALL PHOTOS ➔</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* ================= STATS BAR (Dark Navy Box with 4 Floating White Cards) ================= */}
        <View style={[styles.statsSectionWrapper, { backgroundColor: "#F8FAFC", paddingVertical: isDesktop ? 40 : 20 }]}>
          <View style={{ maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: paddingHorizontal }}>
            <View style={styles.statsDarkBar}>
              <View style={[styles.statsCardsRow, isDesktop && { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
                {/* Card 1 */}
                <View style={[styles.statWhiteCard, isDesktop && { width: "23.5%", marginBottom: 0 }]}>
                  <Ionicons name="time-outline" size={24} color="#0B5CAD" />
                  <Text style={styles.statCardValue}>{currentTrip.duration || "5 Days"}</Text>
                  <Text style={styles.statCardLabel}>TOTAL DURATION</Text>
                </View>

                {/* Card 2 */}
                <View style={[styles.statWhiteCard, isDesktop && { width: "23.5%", marginBottom: 0 }]}>
                  <Ionicons name="speedometer-outline" size={24} color="#0B5CAD" />
                  <Text style={styles.statCardValue}>{currentTrip.fitnessLevel || currentTrip.difficulty || "Moderate"}</Text>
                  <Text style={styles.statCardLabel}>FITNESS LEVEL</Text>
                </View>

                {/* Card 3 */}
                <View style={[styles.statWhiteCard, isDesktop && { width: "23.5%", marginBottom: 0 }]}>
                  <Ionicons name="people-outline" size={24} color="#0B5CAD" />
                  <Text style={styles.statCardValue}>{currentTrip.groupSize || (currentTrip.members ? `${currentTrip.members} Max` : "15 Max")}</Text>
                  <Text style={styles.statCardLabel}>GROUP SIZE</Text>
                </View>

                {/* Card 4 */}
                <View style={[styles.statWhiteCard, isDesktop && { width: "23.5%", marginBottom: 0 }]}>
                  <Ionicons name="calendar-outline" size={24} color="#0B5CAD" />
                  <Text style={styles.statCardValue}>{currentTrip.bestSeason || "Spring - Autumn"}</Text>
                  <Text style={styles.statCardLabel}>BEST SEASON</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* ================= READY TO BEGIN YOUR ADVENTURE (CTA Banner) ================= */}
        <View style={[styles.ctaSectionWrapper, { backgroundColor: "#FFFFFF", paddingVertical: isDesktop ? 60 : 30 }]}>
          <View style={{ maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: paddingHorizontal }}>
            <ImageBackground
              source={require("../../assets/adventure-bg.jpg")}
              style={styles.ctaBg}
              imageStyle={{ borderRadius: 28 }}
            >
              <View style={styles.ctaOverlay}>
                <View style={{ alignItems: "center", paddingVertical: isDesktop ? 70 : 45, paddingHorizontal: 24 }}>
                  <Text style={styles.ctaSmallBadgeText}>START YOUR JOURNEY</Text>

                  <Text style={[styles.ctaHeading, { fontSize: isDesktop ? 48 : 30, textAlign: "center" }]}>
                    READY TO BEGIN{"\n"}YOUR ADVENTURE?
                  </Text>

                  <Text style={[styles.ctaDescription, { fontSize: isDesktop ? 16 : 14, textAlign: "center", maxWidth: 680 }]}>
                    Join the elite club of explorers who demand the best from nature and create unforgettable memories with every journey.
                  </Text>

                  <View style={styles.ctaButtonsRow}>
                    <TouchableOpacity style={styles.ctaPrimaryBtn} onPress={() => navigation.navigate("BrowseTrips")}>
                      <Text style={styles.ctaPrimaryText}>BOOK A TRIP</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.ctaSecondaryBtn} onPress={() => navigation.navigate("Contact")}>
                      <Text style={styles.ctaSecondaryText}>CONTACT US</Text>
                    </TouchableOpacity>
                  </View>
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

  heroBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    alignSelf: "flex-start",
    marginBottom: 16,
  },

  heroBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontWeight: "900",
    letterSpacing: 1,
  },

  heroDescription: {
    color: "#F1F5F9",
    marginTop: 14,
    lineHeight: 24,
  },

  infoRow: {
    flexDirection: "column",
    gap: 12,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },

  infoLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#94A3B8",
    letterSpacing: 1,
  },

  infoValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 2,
  },

  bookNowBtn: {
    backgroundColor: "#0088FF",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 28,
    alignSelf: "flex-start",
    cursor: "pointer",
    elevation: 4,
  },

  bookNowBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 1,
  },

  /* ABOUT THIS ADVENTURE */
  aboutSectionWrapper: {},

  aboutSection: {},

  aboutSmallTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B5CAD",
    letterSpacing: 1.5,
    marginBottom: 6,
  },

  aboutTitle: {
    fontSize: 36,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 16,
  },

  aboutParagraph: {
    fontSize: 16,
    color: "#64748B",
    lineHeight: 26,
    marginBottom: 16,
  },

  learnMoreBtn: {
    backgroundColor: "#0088FF",
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
    alignSelf: "flex-start",
    marginTop: 10,
    cursor: "pointer",
  },

  learnMoreBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  aboutImage: {
    width: "100%",
    height: 380,
    borderRadius: 24,
  },

  /* EXCLUSIVE FEATURES */
  featuresSectionWrapper: {},

  featuresDarkCard: {
    backgroundColor: "#1E293B",
    borderRadius: 28,
    padding: 40,
  },

  featuresSmallTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#38BDF8",
    letterSpacing: 1.5,
    marginBottom: 6,
  },

  featuresTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  featuresGrid: {
    flexDirection: "column",
  },

  featureCardItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },

  featureIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  featureCardHeading: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },

  featureCardText: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
  },

  /* ADVENTURE ITINERARY */
  itinerarySectionWrapper: {},

  itinerarySection: {},

  itinerarySmallTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B5CAD",
    letterSpacing: 1.5,
    marginBottom: 6,
  },

  itineraryMainTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0F172A",
  },

  timelineContainer: {
    marginTop: 10,
  },

  /* ULTRA-COMPACT ZIGZAG ROUTE TIMELINE */
  zigzagDesktopRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    marginVertical: 2,
  },

  zigzagMobileRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    marginVertical: 3,
  },

  zigzagSideCol: {
    flex: 1,
    justifyContent: "center",
  },

  zigzagNodeCol: {
    width: 38,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },

  zigzagSpineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#CBD5E1",
  },

  zigzagPinCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#0B5CAD",
    borderWidth: 2,
    borderColor: "#BFDBFE",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#0B5CAD",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    zIndex: 2,
    marginVertical: 2,
  },

  pinCircleStart: {
    backgroundColor: "#0284C7",
    borderColor: "#BAE6FD",
  },

  pinCircleEnd: {
    backgroundColor: "#16A34A",
    borderColor: "#BBF7D0",
  },

  zigzagPinNum: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },

  zigzagCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    paddingHorizontal: 14,
    paddingVertical: 8,
    width: "100%",
    maxWidth: 410,
    elevation: 1,
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  zigzagCardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  zigzagCardTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },

  zigzagBadgeGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  zigzagStepPill: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#DBEAFE",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },

  stepBadgeStart: {
    backgroundColor: "#F0F9FF",
    borderColor: "#BAE6FD",
  },

  stepBadgeEnd: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
  },

  zigzagStepPillText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#0B5CAD",
    letterSpacing: 0.5,
  },

  zigzagTimeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },

  zigzagTimeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#475569",
  },

  zigzagAboutRow: {
    marginTop: 5,
  },

  zigzagAboutPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F9FF",
    borderWidth: 1,
    borderColor: "#BAE6FD",
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
    alignSelf: "flex-start",
  },

  zigzagAboutPillText: {
    fontSize: 10.5,
    fontWeight: "600",
    color: "#0284C7",
  },

  /* CAPTURED MOMENTS GALLERY */
  gallerySectionWrapper: {},

  gallerySection: {},

  galleryHeaderRow: {},

  gallerySmallTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0B5CAD",
    letterSpacing: 1.5,
    marginBottom: 4,
  },

  galleryTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0F172A",
  },

  /* MULTI-DAY TIMELINE STYLES */
  dayGroupContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 24,
    marginBottom: 32,
  },

  dayHeaderBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    gap: 12,
  },

  dayBadgePill: {
    backgroundColor: "#0B5CAD",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },

  dayBadgePillText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1,
  },

  dayHeaderTimes: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },

  timeTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },

  timeTagText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0B5CAD",
  },

  refreshGalleryBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#93C5FD",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    cursor: "pointer",
  },

  refreshGalleryBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0B5CAD",
  },

  viewPhotosBtn: {
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 24,
    cursor: "pointer",
  },

  viewPhotosBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
    letterSpacing: 1,
  },

  tripGalleryEmptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderStyle: "dashed",
    marginVertical: 16,
  },

  tripGalleryEmptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 6,
    textAlign: "center",
  },

  tripGalleryEmptySub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    maxWidth: 440,
    lineHeight: 20,
    marginBottom: 20,
  },

  tripGalleryEmptyBtn: {
    backgroundColor: "#0B5CAD",
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: 22,
    cursor: "pointer",
  },

  tripGalleryEmptyBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  collageGrid: {
    marginTop: 20,
  },

  tallImageWrapper: {
    marginBottom: 16,
  },

  tallImage: {
    width: "100%",
    height: 420,
    borderRadius: 20,
  },

  rightImagesCol: {},

  gridSquareImage: {
    width: "48.5%",
    height: 200,
    borderRadius: 18,
  },

  gridWideImage: {
    width: "100%",
    height: 204,
    borderRadius: 18,
  },

  /* STATS BAR DARK NAVY WITH 4 WHITE CARDS */
  statsSectionWrapper: {},

  statsDarkBar: {
    backgroundColor: "#1E293B",
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 24,
  },

  statsCardsRow: {
    flexDirection: "column",
    gap: 16,
  },

  statWhiteCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    marginBottom: 12,
    elevation: 3,
  },

  statCardValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 8,
  },

  statCardLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
    letterSpacing: 1.5,
    marginTop: 4,
  },

  /* READY TO BEGIN CTA BANNER */
  ctaSectionWrapper: {},

  ctaBg: {
    width: "100%",
    overflow: "hidden",
    borderRadius: 28,
  },

  ctaOverlay: {
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    borderRadius: 28,
  },

  ctaSmallBadgeText: {
    color: "#38BDF8",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 12,
  },

  ctaHeading: {
    color: "#FFFFFF",
    fontWeight: "900",
    lineHeight: 56,
    letterSpacing: 1,
  },

  ctaDescription: {
    color: "#CBD5E1",
    marginTop: 14,
    lineHeight: 24,
  },

  ctaButtonsRow: {
    flexDirection: "row",
    marginTop: 30,
    gap: 16,
  },

  ctaPrimaryBtn: {
    backgroundColor: "#0B2545",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 28,
    cursor: "pointer",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },

  ctaPrimaryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 1,
  },

  ctaSecondaryBtn: {
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    cursor: "pointer",
  },

  ctaSecondaryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 1,
  },

  /* ADDITIONAL SERVICES SECTION */
  servicesSectionWrapper: {},

  servicesContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 24,
    padding: 32,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  servicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },

  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },

  serviceIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  serviceCardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 2,
  },

  serviceCardDesc: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 16,
  },
});
