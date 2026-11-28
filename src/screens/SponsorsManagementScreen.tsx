import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { resolveAsset, useData } from '../context/DataContext';
import { pickImageFromDevice, uploadImageToFirebaseStorage } from '../utils/imageUpload';

export default function SponsorsManagementScreen() {
  const {
    sponsors = [],
    addSponsor,
    updateSponsor,
    deleteSponsor,
  } = useData() as any;

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSponsorId, setEditingSponsorId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Sponsor form
  const [sponsorForm, setSponsorForm] = useState({
    sponsorName: '',
    companyName: '',
    logo: 'logo.png',
    phone: '',
    email: '',
    trips: '1',
    status: 'ACTIVE',
    uploadedFileName: '',
    uploadedFileSize: '',
  });

  const handleUploadLogo = async () => {
    try {
      const res = await pickImageFromDevice();
      if (res && res.dataUrl) {
        setSponsorForm((prev) => ({
          ...prev,
          logo: res.dataUrl,
          uploadedFileName: res.fileName || 'custom_logo.png',
          uploadedFileSize: res.fileSize || '',
        }));
      }
    } catch (e) {
      console.warn('Error uploading logo:', e);
    }
  };

  const handleOpenAdd = () => {
    setEditingSponsorId(null);
    setSponsorForm({
      sponsorName: '',
      companyName: '',
      logo: 'logo.png',
      phone: '',
      email: '',
      trips: '1',
      status: 'ACTIVE',
      uploadedFileName: '',
      uploadedFileSize: '',
    });
    setModalVisible(true);
  };

  const handleOpenEdit = (sponsor: any) => {
    setEditingSponsorId(sponsor.id);
    setSponsorForm({
      sponsorName: sponsor.sponsorName || sponsor.name || '',
      companyName: sponsor.companyName || sponsor.name || '',
      logo: sponsor.logo || sponsor.imageKey || 'logo.png',
      phone: sponsor.phone || sponsor.contactNumber || '',
      email: sponsor.email || sponsor.contact || '',
      trips: sponsor.trips ? String(sponsor.trips) : '1',
      status: sponsor.status || 'ACTIVE',
      uploadedFileName: (sponsor.logo && sponsor.logo.startsWith('data:')) ? 'Uploaded Custom Logo' : '',
      uploadedFileSize: '',
    });
    setModalVisible(true);
  };

  const handleSaveSponsor = async () => {
    if (!sponsorForm.sponsorName.trim()) {
      alert('Please enter sponsor name');
      return;
    }
    if (!sponsorForm.companyName.trim()) {
      alert('Please enter company name');
      return;
    }
    if (!sponsorForm.email.trim()) {
      alert('Please enter email address');
      return;
    }
    if (!sponsorForm.trips.trim()) {
      alert('Please enter total trips count');
      return;
    }

    setSaving(true);
    try {
      let finalLogo = sponsorForm.logo.trim() || 'logo.png';
      if (finalLogo.startsWith('data:')) {
        try {
          const storageUrl = await uploadImageToFirebaseStorage(finalLogo, 'sponsors');
          if (storageUrl) {
            finalLogo = storageUrl;
          }
        } catch (uploadErr) {
          console.warn('Storage upload error for sponsor logo:', uploadErr);
        }
      }

      const payload = {
        sponsorName: sponsorForm.sponsorName.trim(),
        companyName: sponsorForm.companyName.trim(),
        name: sponsorForm.companyName.trim(),
        logo: finalLogo,
        imageKey: finalLogo,
        phone: sponsorForm.phone.trim() || '+92 340 5866007',
        email: sponsorForm.email.trim(),
        contact: sponsorForm.email.trim(),
        trips: sponsorForm.trips.trim(),
        status: sponsorForm.status || 'ACTIVE',
      };

      if (editingSponsorId) {
        await updateSponsor(editingSponsorId, payload);
      } else {
        await addSponsor(payload);
      }
      setModalVisible(false);
    } catch (err: any) {
      console.warn('Error saving sponsor to Firestore:', err);
      alert('Error saving sponsor: ' + (err?.message || err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from sponsors?`)) {
      try {
        await deleteSponsor(id);
      } catch (err: any) {
        console.warn('Error deleting sponsor:', err);
        alert('Error deleting sponsor: ' + (err?.message || err));
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.sidebar}>
        <Sidebar activeScreen="Sponsors" />
      </View>

      <View style={styles.main}>
        <TopBar />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Header */}
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>Sponsors & Strategic Partners</Text>
              <Text style={styles.subtitle}>
                Manage corporate sponsors, company logos, trips count, and live status fetched dynamically from Firestore.
              </Text>
            </View>

            <TouchableOpacity style={styles.addBtn} onPress={handleOpenAdd}>
              <Text style={styles.addBtnText}>+ ADD NEW SPONSOR</Text>
            </TouchableOpacity>
          </View>

          {/* Sponsors Table */}
          <View style={styles.tableContainer}>
            <View style={styles.tableHeader}>
              <View style={styles.colSponsorName}>
                <Text style={styles.th}>SPONSOR NAME</Text>
              </View>
              <View style={styles.colCompanyName}>
                <Text style={styles.th}>COMPANY NAME</Text>
              </View>
              <View style={styles.colLogo}>
                <Text style={[styles.th, { textAlign: 'center' }]}>COMPANY LOGO</Text>
              </View>
              <View style={styles.colTrips}>
                <Text style={[styles.th, { textAlign: 'center' }]}>TOTAL TRIPS</Text>
              </View>
              <View style={styles.colEmail}>
                <Text style={styles.th}>CONTACT EMAIL</Text>
              </View>
              <View style={styles.colStatus}>
                <Text style={[styles.th, { textAlign: 'center' }]}>STATUS</Text>
              </View>
              <View style={styles.colActions}>
                <Text style={[styles.th, { textAlign: 'center' }]}>ACTIONS</Text>
              </View>
            </View>

            {sponsors.length === 0 && (
              <View style={{ paddingVertical: 48, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 15, color: '#94A3B8', fontWeight: '500' }}>
                  No sponsors found. Click "Add New Sponsor" to create one.
                </Text>
              </View>
            )}

            {sponsors.map((sponsor: any) => {
              const displayName = sponsor.sponsorName || sponsor.name || 'Sponsor';
              const displayCompany = sponsor.companyName || sponsor.name || '-';
              const displayEmail = sponsor.email || sponsor.contact || '-';
              const tripsCount = sponsor.trips || '0';
              const logoAsset = resolveAsset(sponsor.logo || (sponsor as any).imageKey, 'logo.png');
              const initials = (displayName || displayCompany).substring(0, 2).toUpperCase();

              return (
                <View style={styles.tableRow} key={sponsor.id}>
                  {/* 1. Sponsor Name */}
                  <View style={[styles.colSponsorName, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
                    <View style={styles.logoCircle}>
                      <Text style={styles.logoText}>{initials}</Text>
                    </View>
                    <Text style={styles.sponsorNameText} numberOfLines={1}>{displayName}</Text>
                  </View>

                  {/* 2. Company Name */}
                  <View style={styles.colCompanyName}>
                    <Text style={styles.companyNameText} numberOfLines={1}>
                      {displayCompany}
                    </Text>
                  </View>

                  {/* 3. Company Logo */}
                  <View style={styles.colLogo}>
                    <View style={styles.logoThumbWrapper}>
                      <Image source={logoAsset} style={styles.logoThumb} resizeMode="contain" />
                    </View>
                  </View>

                  {/* 4. Total Trips Count */}
                  <View style={styles.colTrips}>
                    <Text style={styles.tripsText}>
                      {tripsCount} Trips
                    </Text>
                  </View>

                  {/* 5. Contact Email */}
                  <View style={styles.colEmail}>
                    <Text style={styles.emailText} numberOfLines={1}>
                      {displayEmail}
                    </Text>
                  </View>

                  {/* 6. Status */}
                  <View style={styles.colStatus}>
                    <Text
                      style={[
                        styles.statusTag,
                        sponsor.status === 'ACTIVE'
                          ? styles.statusActive
                          : styles.statusInactive,
                      ]}
                    >
                      {sponsor.status}
                    </Text>
                  </View>

                  {/* 7. Actions (Edit & Remove) */}
                  <View style={[styles.colActions, { flexDirection: 'row', justifyContent: 'center', gap: 8 }]}>
                    <TouchableOpacity
                      style={styles.editActionBtn}
                      onPress={() => handleOpenEdit(sponsor)}
                    >
                      <Text style={styles.editActionText}>✏️ Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.deleteActionBtn}
                      onPress={() => handleDelete(sponsor.id, displayCompany || displayName)}
                    >
                      <Text style={styles.deleteActionText}>🗑️ Remove</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Add / Edit Sponsor Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingSponsorId ? 'Edit Sponsor Details' : 'Add New Sponsor'}
                </Text>
                <Text style={styles.modalSubTitle}>
                  Manage corporate sponsor details, company logo, trips count, and contact email.
                </Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formGrid}>
              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 14 }]}>
                  <Text style={styles.formLabel}>SPONSOR NAME *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. John Doe / Muhammad Ali"
                    placeholderTextColor="#94A3B8"
                    value={sponsorForm.sponsorName}
                    onChangeText={(t) => setSponsorForm({ ...sponsorForm, sponsorName: t })}
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>COMPANY NAME *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. Moon Restaurant / Mountain Gear"
                    placeholderTextColor="#94A3B8"
                    value={sponsorForm.companyName}
                    onChangeText={(t) => setSponsorForm({ ...sponsorForm, companyName: t })}
                  />
                </View>
              </View>

              {/* Company Logo Section with Device Upload & Preview */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>COMPANY LOGO *</Text>
                <View style={styles.logoUploadRow}>
                  <View style={styles.logoPreviewBox}>
                    <Image
                      source={resolveAsset(sponsorForm.logo, 'logo.png')}
                      style={styles.logoPreviewImg}
                      resizeMode="contain"
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <TouchableOpacity
                      style={styles.uploadBtn}
                      onPress={handleUploadLogo}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="cloud-upload-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                      <Text style={styles.uploadBtnText}>Upload Logo from Device</Text>
                    </TouchableOpacity>
                    {sponsorForm.uploadedFileName ? (
                      <Text style={styles.uploadedNameText}>
                        ✓ {sponsorForm.uploadedFileName} {sponsorForm.uploadedFileSize ? `(${sponsorForm.uploadedFileSize})` : ''}
                      </Text>
                    ) : (
                      <Text style={styles.logoHintText}>
                        Upload PNG, JPG, or SVG logo. Transparent background recommended.
                      </Text>
                    )}
                  </View>
                </View>

                {/* Optional Custom Key / URL input */}
                <TextInput
                  style={[styles.formInput, { marginTop: 10 }]}
                  placeholder="Or enter logo filename or URL (e.g. logo.png)"
                  placeholderTextColor="#94A3B8"
                  value={sponsorForm.uploadedFileName ? '' : sponsorForm.logo}
                  onChangeText={(t) => setSponsorForm({ ...sponsorForm, logo: t, uploadedFileName: '' })}
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 14 }]}>
                  <Text style={styles.formLabel}>TOTAL TRIPS COUNT *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. 5"
                    placeholderTextColor="#94A3B8"
                    value={sponsorForm.trips}
                    onChangeText={(t) => setSponsorForm({ ...sponsorForm, trips: t })}
                    keyboardType="numeric"
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>CONTACT NUMBER</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. +92 340 5866007"
                    placeholderTextColor="#94A3B8"
                    value={sponsorForm.phone}
                    onChangeText={(t) => setSponsorForm({ ...sponsorForm, phone: t })}
                  />
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 14 }]}>
                  <Text style={styles.formLabel}>CONTACT EMAIL *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="contact@company.com"
                    placeholderTextColor="#94A3B8"
                    value={sponsorForm.email}
                    onChangeText={(t) => setSponsorForm({ ...sponsorForm, email: t })}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>ACCOUNT STATUS</Text>
                  <View style={styles.optionPillRow}>
                    {['ACTIVE', 'INACTIVE'].map((st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.optionPill,
                          sponsorForm.status === st && styles.activeOptionPill,
                        ]}
                        onPress={() => setSponsorForm({ ...sponsorForm, status: st })}
                      >
                        <Text
                          style={[
                            styles.optionPillText,
                            sponsorForm.status === st && styles.activeOptionPillText,
                          ]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
                disabled={saving}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, saving && { opacity: 0.7 }]}
                onPress={handleSaveSponsor}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveBtnText}>
                    {editingSponsorId ? 'Save Changes' : 'Add Sponsor'}
                  </Text>
                )}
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
    marginBottom: 20,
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
    minWidth: 920,
  },

  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },

  th: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.5,
  },

  colSponsorName: {
    flex: 1.8,
    paddingRight: 10,
    justifyContent: 'center',
  },

  colCompanyName: {
    flex: 1.6,
    paddingRight: 10,
    justifyContent: 'center',
  },

  colLogo: {
    width: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },

  colTrips: {
    width: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },

  colEmail: {
    flex: 2,
    paddingRight: 10,
    justifyContent: 'center',
  },

  colStatus: {
    width: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },

  colActions: {
    width: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },

  td: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
  },

  companyNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },

  tripsText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0284C7',
    textAlign: 'center',
  },

  emailText: {
    fontSize: 13,
    color: '#0B5CAD',
    fontWeight: '500',
  },

  logoCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoText: {
    color: '#0284C7',
    fontSize: 13,
    fontWeight: '800',
  },

  logoThumbWrapper: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  logoThumb: {
    width: 36,
    height: 36,
  },

  sponsorNameText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },

  statusTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: '800',
  },

  statusActive: {
    color: '#16A34A',
    backgroundColor: '#DCFCE7',
  },

  statusInactive: {
    color: '#64748B',
    backgroundColor: '#F1F5F9',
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

  // Modals
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  modalContent: {
    width: '100%',
    maxWidth: 600,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingBottom: 14,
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

  /* LOGO UPLOAD & PREVIEW STYLES */
  logoUploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: 12,
  },

  logoPreviewBox: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },

  logoPreviewImg: {
    width: '100%',
    height: '100%',
  },

  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#0B5CAD',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 6,
  },

  uploadBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  uploadedNameText: {
    color: '#16A34A',
    fontSize: 11,
    fontWeight: '700',
  },

  logoHintText: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 16,
  },
});