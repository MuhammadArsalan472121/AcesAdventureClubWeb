import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  StatusBar,
  ScrollView,
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  Linking,
  Platform,
  Modal,
  Pressable,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import Header from "../components/Header";
import Footer from "../components/Footer";
import useResponsive from "../hooks/useResponsive";
import { useData, resolveAsset } from "../context/DataContext";
import { animateHero, animateCards, animateSection } from "../utils/animations";

const { height, width } = Dimensions.get("window");

export default function PartnerScreen() {
  const navigation = useNavigation();
  const { officialPartner, partnerBenefits, sponsors = [] } = useData();
  const [selectedSponsor, setSelectedSponsor] = useState(null);
  const activeSponsors = (sponsors || []).filter((s) => s && s.status !== "INACTIVE");
  const {
    isMobile,
    isDesktop,
    isTablet,
    isLargeDesktop,
    contentMaxWidth,
    paddingHorizontal,
  } = useResponsive();

  const handleOpenWhatsApp = () => {
    const rawNumber = "+92 340 5866007";
    const cleanNumber = rawNumber.replace(/[^0-9]/g, "");
    const text = encodeURIComponent("Hello Aces Adventure Club! I am interested in becoming an official partner / sponsor.");
    const url = `https://wa.me/${cleanNumber}?text=${text}`;
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.open(url, "_blank");
    } else {
      Linking.openURL(url).catch((err) => console.warn("WhatsApp open error:", err));
    }
  };

  // GSAP entrance animations on mount
  useEffect(() => {
    animateHero(".gsap-partner-hero");
    const t = setTimeout(() => {
      animateCards(".gsap-partner-card");
      animateSection(".gsap-partner-section");
    }, 350);
    return () => clearTimeout(t);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ================= HERO SECTION ================= */}
        <ImageBackground
          source={require("../../assets/partnerhero.jpg")}
          style={[styles.hero, { height: isDesktop ? 650 : height * 0.85 }]}
          resizeMode="cover"
        >
          <View className="gsap-partner-hero" style={[styles.overlay, { paddingHorizontal: paddingHorizontal }]}>
            <Header />

            <View style={[styles.heroContent, { maxWidth: contentMaxWidth, width: "100%", alignSelf: "center" }]}>
              <View style={styles.partnerBadge}>
                <Text style={styles.partnerBadgeText}>• OFFICIAL PARTNERSHIPS •</Text>
              </View>

              <Text style={[styles.heroTitle, { fontSize: isDesktop ? 54 : 34 }]}>
                Our Trusted Adventure{"\n"}Partner
              </Text>

              <Text style={[styles.heroDescription, { fontSize: isDesktop ? 17 : 15, maxWidth: 750 }]}>
                Work together to create safe, memorable, and premium outdoor experiences across Pakistan's most scenic destinations.
              </Text>

              <View style={styles.heroButtons}>
                <TouchableOpacity
                  style={styles.greenPartnerBtn}
                  onPress={handleOpenWhatsApp}
                  activeOpacity={0.85}
                >
                  <Ionicons name="logo-whatsapp" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.greenPartnerBtnText}>Become a Partner</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ImageBackground>

        {/* ================= SPONSORED PARTNER BRANDS (Logos, Names & Official Badges Only) ================= */}
        <View className="gsap-partner-section" style={[styles.sponsorsShowcaseWrapper, { backgroundColor: "#F8FAFC", paddingVertical: isDesktop ? 80 : 50 }]}>
          <View style={{ maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: paddingHorizontal }}>
            <View style={{ alignItems: "center", marginBottom: 40 }}>
              <View style={styles.partnerSectionBadge}>
                <Text style={styles.partnerSectionBadgeText}>• OUR VALUED PARTNERS •</Text>
              </View>
              <Text style={[styles.showcaseTitle, { fontSize: isDesktop ? 38 : 28 }]}>
                Sponsors, Brands & Corporate Partners
              </Text>
              <Text style={styles.showcaseSubtitle}>
                Proudly collaborating with visionary brands, hospitality partners, and outdoor pioneers across Pakistan.
              </Text>
            </View>

            {/* Grid of Company Logos and Names */}
            {activeSponsors.length === 0 ? (
              <View style={{ alignItems: "center", paddingVertical: 40 }}>
                <Text style={{ fontSize: 16, color: "#64748B", fontWeight: "500" }}>
                  No active corporate partners or sponsors currently listed.
                </Text>
              </View>
            ) : (
              <View style={styles.sponsorGrid}>
                {activeSponsors.map((sponsor, index) => {
                  const companyName = sponsor.companyName || sponsor.name || "Brand Partner";
                  const logoAsset = sponsor.logo || sponsor.imageKey || "logo.png";
                  return (
                    <TouchableOpacity
                      key={sponsor.id || index}
                      className="gsap-partner-card interactive-card"
                      style={[
                        styles.sponsorBrandCard,
                        {
                          width: isDesktop ? "23.5%" : isTablet ? "31.5%" : "48%",
                        },
                      ]}
                      onPress={() => setSelectedSponsor(sponsor)}
                      activeOpacity={0.85}
                      accessibilityRole="button"
                      accessibilityLabel={`View ${companyName} logo`}
                    >
                      <View style={styles.sponsorLogoBox}>
                        <Image
                          source={resolveAsset(logoAsset, "logo.png")}
                          style={styles.sponsorLogoImg}
                          resizeMode="contain"
                        />
                      </View>

                      {/* Official Corporate Partner Label */}
                      <View style={styles.officialBadge}>
                        <Ionicons name="shield-checkmark" size={12} color="#16A34A" style={{ marginRight: 4 }} />
                        <Text style={styles.officialBadgeText}>Official Corporate Partner</Text>
                      </View>

                      {/* Company Name below the label */}
                      <Text style={styles.sponsorBrandName} numberOfLines={2}>
                        {companyName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        {/* ================= PARTNERSHIP BENEFITS (6 White Feature Cards Grid) ================= */}
        <View style={[styles.benefitSectionWrapper, { backgroundColor: "#F7FAFD" }]}>
          <View
            style={[
              styles.benefitSection,
              {
                maxWidth: contentMaxWidth,
                width: "100%",
                alignSelf: "center",
                paddingHorizontal: paddingHorizontal,
                paddingVertical: isDesktop ? 80 : 50,
              },
            ]}
          >
            <View style={{ alignItems: "center", marginBottom: 40 }}>
              <Text style={styles.benefitSmallTag}>WHY PARTNER WITH US</Text>
              <Text style={styles.benefitTitle}>Partnership Benefits</Text>
            </View>

            {/* 6 Feature Cards Grid */}
            <View style={[styles.benefitCardsGrid, isDesktop && { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }]}>
              {/* Card 1 */}
              <View style={[styles.benefitCardItem, isDesktop && { width: "31.5%", marginBottom: 24 }]}>
                <View style={styles.benefitIconBox}>
                  <Ionicons name="person-outline" size={24} color="#0B5CAD" />
                </View>
                <Text style={styles.benefitCardHeading}>Professional Guides</Text>
                <Text style={styles.benefitCardText}>
                  Access to our network of top-tier mountain guides and local field leaders.
                </Text>
              </View>

              {/* Card 2 */}
              <View style={[styles.benefitCardItem, isDesktop && { width: "31.5%", marginBottom: 24 }]}>
                <View style={styles.benefitIconBox}>
                  <Ionicons name="bonfire-outline" size={24} color="#0B5CAD" />
                </View>
                <Text style={styles.benefitCardHeading}>Camping Equipment</Text>
                <Text style={styles.benefitCardText}>
                  All-weather high-altitude tents and sleeping systems for expeditions.
                </Text>
              </View>

              {/* Card 3 */}
              <View style={[styles.benefitCardItem, isDesktop && { width: "31.5%", marginBottom: 24 }]}>
                <View style={styles.benefitIconBox}>
                  <Ionicons name="shield-checkmark-outline" size={24} color="#0B5CAD" />
                </View>
                <Text style={styles.benefitCardHeading}>Travel Insurance</Text>
                <Text style={styles.benefitCardText}>
                  Comprehensive coverage for high-altitude trekking and emergency medical care.
                </Text>
              </View>

              {/* Card 4 */}
              <View style={[styles.benefitCardItem, isDesktop && { width: "31.5%", marginBottom: 24 }]}>
                <View style={styles.benefitIconBox}>
                  <Ionicons name="camera-outline" size={24} color="#0B5CAD" />
                </View>
                <Text style={styles.benefitCardHeading}>Photographic Support</Text>
                <Text style={styles.benefitCardText}>
                  Professional media coverage to capture your journey in high definition.
                </Text>
              </View>

              {/* Card 5 */}
              <View style={[styles.benefitCardItem, isDesktop && { width: "31.5%", marginBottom: 24 }]}>
                <View style={styles.benefitIconBox}>
                  <Ionicons name="pricetag-outline" size={24} color="#0B5CAD" />
                </View>
                <Text style={styles.benefitCardHeading}>Member Discount Rates</Text>
                <Text style={styles.benefitCardText}>
                  Special member rates for equipment rental, gear gear, and expedition supplies.
                </Text>
              </View>

              {/* Card 6 */}
              <View style={[styles.benefitCardItem, isDesktop && { width: "31.5%", marginBottom: 24 }]}>
                <View style={styles.benefitIconBox}>
                  <Ionicons name="call-outline" size={24} color="#0B5CAD" />
                </View>
                <Text style={styles.benefitCardHeading}>24/7 Field Support</Text>
                <Text style={styles.benefitCardText}>
                  Dedicated emergency response team and 24/7 satellite communication.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ================= BECOME AN OFFICIAL ADVENTURE PARTNER (CTA Banner) ================= */}
        <View style={[styles.ctaSectionWrapper, { backgroundColor: "#FFFFFF", paddingVertical: isDesktop ? 60 : 30 }]}>
          <View style={{ maxWidth: contentMaxWidth, width: "100%", alignSelf: "center", paddingHorizontal: paddingHorizontal }}>
            <ImageBackground
              source={require("../../assets/partnerBanner.jpg")}
              style={styles.ctaBg}
              imageStyle={{ borderRadius: 28 }}
            >
              <View style={styles.ctaOverlay}>
                <View style={{ alignItems: "center", paddingVertical: isDesktop ? 70 : 45, paddingHorizontal: 24 }}>
                  <Text style={[styles.ctaTitleWhite, { fontSize: isDesktop ? 44 : 28, textAlign: "center" }]}>
                    BECOME AN OFFICIAL
                  </Text>

                  <Text style={[styles.ctaTitleBlue, { fontSize: isDesktop ? 44 : 28, textAlign: "center" }]}>
                    ADVENTURE PARTNER
                  </Text>

                  <Text style={[styles.ctaDescription, { fontSize: isDesktop ? 16 : 14, textAlign: "center", maxWidth: 680 }]}>
                    Join our network of industry leaders, brands, and local organizations as we shape the future of outdoor adventure in Pakistan.
                  </Text>

                  <View style={styles.ctaButtonsRow}>
                    <TouchableOpacity
                      style={styles.ctaSecondaryBtn}
                      onPress={handleOpenWhatsApp}
                      activeOpacity={0.85}
                    >
                      <Ionicons name="logo-whatsapp" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                      <Text style={styles.ctaSecondaryText}>Partner with Us</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.ctaPrimaryBtn} onPress={() => navigation.navigate("Contact")}>
                      <Text style={styles.ctaPrimaryText}>Contact Team</Text>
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

      {/* ================= FULL-SIZE LOGO LIGHTBOX MODAL ================= */}
      <Modal
        visible={!!selectedSponsor}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedSponsor(null)}
      >
        <Pressable style={styles.lightboxBackdrop} onPress={() => setSelectedSponsor(null)}>
          <Pressable style={styles.lightboxBox} onPress={(e) => e && e.stopPropagation && e.stopPropagation()}>
            <TouchableOpacity
              style={styles.lightboxCloseBtn}
              onPress={() => setSelectedSponsor(null)}
              activeOpacity={0.8}
              accessibilityLabel="Close Preview"
            >
              <Ionicons name="close" size={22} color="#0F172A" />
            </TouchableOpacity>

            <View style={styles.lightboxLogoContainer}>
              <Image
                source={resolveAsset(
                  selectedSponsor?.logo || selectedSponsor?.imageKey,
                  "logo.png"
                )}
                style={styles.lightboxLogoImg}
                resizeMode="contain"
              />
            </View>

            <View style={styles.lightboxInfo}>
              <View style={styles.lightboxBadge}>
                <Ionicons name="shield-checkmark" size={13} color="#16A34A" style={{ marginRight: 5 }} />
                <Text style={styles.lightboxBadgeText}>OFFICIAL CORPORATE PARTNER</Text>
              </View>
              <Text style={styles.lightboxCompanyName}>
                {selectedSponsor?.companyName || selectedSponsor?.name || "Official Partner"}
              </Text>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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

  partnerBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    alignSelf: "flex-start",
    marginBottom: 16,
  },

  partnerBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontWeight: "900",
    letterSpacing: 0.5,
  },

  heroDescription: {
    color: "#F1F5F9",
    marginTop: 14,
    lineHeight: 24,
  },

  heroButtons: {
    flexDirection: "row",
    marginTop: 30,
    gap: 16,
  },

  greenPartnerBtn: {
    backgroundColor: "#16A34A",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 28,
    cursor: "pointer",
    elevation: 4,
    shadowColor: "#16A34A",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  greenPartnerBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  primaryButton: {
    backgroundColor: "#0088FF",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 28,
    cursor: "pointer",
    elevation: 4,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  secondaryButton: {
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    cursor: "pointer",
  },

  secondaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  /* PARTNER PROFILE */
  partnerSectionWrapper: {},

  partnerSection: {},

  partnerImage: {
    width: "100%",
    height: 380,
    borderRadius: 24,
  },

  partnerLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0B5CAD",
    letterSpacing: 1.5,
    marginBottom: 4,
  },

  partnerName: {
    fontSize: 36,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
  },

  partnerTagsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },

  tagChip: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },

  tagChipText: {
    color: "#0B5CAD",
    fontSize: 12,
    fontWeight: "700",
  },

  partnerDescription: {
    fontSize: 15,
    color: "#64748B",
    lineHeight: 26,
  },

  /* SPONSORS SHOWCASE GRID */
  sponsorsShowcaseWrapper: {},

  partnerSectionBadge: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },

  partnerSectionBadgeText: {
    color: "#0B5CAD",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  showcaseTitle: {
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 8,
  },

  showcaseSubtitle: {
    fontSize: 15,
    color: "#64748B",
    textAlign: "center",
    maxWidth: 640,
  },

  sponsorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
    justifyContent: "center",
    marginTop: 10,
  },

  sponsorBrandCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
    minHeight: 220,
  },

  sponsorLogoBox: {
    width: 130,
    height: 130,
    borderRadius: 22,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    padding: 12,
  },

  sponsorLogoImg: {
    width: "100%",
    height: "100%",
  },

  sponsorBrandName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 2,
  },

  officialBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 8,
  },

  officialBadgeText: {
    color: "#16A34A",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  sponsorPersonName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    textAlign: "center",
    marginTop: 2,
    marginBottom: 4,
  },

  lightboxSponsorName: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 6,
  },

  daysText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  viewPackageText: {
    color: "#38BDF8",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 2,
  },

  /* PARTNERSHIP BENEFITS */
  benefitSectionWrapper: {},

  benefitSection: {},

  benefitSmallTag: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0B5CAD",
    letterSpacing: 1.5,
    marginBottom: 6,
  },

  benefitTitle: {
    fontSize: 34,
    fontWeight: "800",
    color: "#0F172A",
  },

  benefitCardsGrid: {},

  benefitCardItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },

  benefitIconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  benefitCardHeading: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },

  benefitCardText: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
  },

  /* BECOME AN OFFICIAL ADVENTURE PARTNER CTA BANNER */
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

  ctaTitleWhite: {
    color: "#FFFFFF",
    fontWeight: "900",
    letterSpacing: 1,
  },

  ctaTitleBlue: {
    color: "#38BDF8",
    fontWeight: "900",
    fontStyle: "italic",
    marginTop: 4,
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
    backgroundColor: "#0088FF",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 28,
    cursor: "pointer",
  },

  ctaPrimaryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  ctaSecondaryBtn: {
    backgroundColor: "#16A34A",
    borderWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 28,
    cursor: "pointer",
    elevation: 4,
    shadowColor: "#16A34A",
    shadowOpacity: 0.45,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  ctaSecondaryText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  viewFullBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F9FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },

  viewFullBadgeText: {
    color: "#0284C7",
    fontSize: 11,
    fontWeight: "700",
  },

  /* LIGHTBOX MODAL */
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  lightboxBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 32,
    maxWidth: 520,
    width: "100%",
    alignItems: "center",
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
  },

  lightboxCloseBtn: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 10,
  },

  lightboxLogoContainer: {
    width: "100%",
    height: 260,
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    marginTop: 14,
    marginBottom: 20,
  },

  lightboxLogoImg: {
    width: "100%",
    height: "100%",
  },

  lightboxInfo: {
    alignItems: "center",
  },

  lightboxCompanyName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 8,
  },

  lightboxBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },

  lightboxBadgeText: {
    color: "#15803D",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
});
