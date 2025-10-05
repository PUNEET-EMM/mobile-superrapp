import { useCorporateProfile } from '@/hooks/Corporate';
import axiosInstance from '@/services/axiosInstance';
import { useQueryClient } from '@tanstack/react-query';
import { State } from 'country-state-city';
import {
    Building2,
    ChevronDown,
    ChevronUp,
    Edit3,
    FileText,
    Mail,
    MapPin,
    Phone,
    Plus,
    UserCheck,
    Users,
} from 'lucide-react-native';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const CorporateProfile = () => {
  const queryClient = useQueryClient();
  const { data, isLoading, refetch, isRefetching } = useCorporateProfile();
  
  const [editingSection, setEditingSection] = useState(null);
  const [saving, setSaving] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    company: true,
    approval: true,
    addresses: true,
  });
  
  const [companyForm, setCompanyForm] = useState({
    companyLegalName: '',
    employeeCount: '',
    gstin: '',
    adminName: '',
    adminContact: '',
    adminEmail: '',
  });
  
  const [addressForm, setAddressForm] = useState({
    address: '',
    state: '',
    city: '',
    pincode: '',
    type: 'delivery',
  });
  
  const [levelForm, setLevelForm] = useState({
    level: '1',
    name: '',
    email: '',
    designation: '',
    contact: '',
  });
  
  const profile = data?.profile;
  const isLevel1 = data?.isLevel1;
  const isLevel2 = data?.isLevel2;
  const userEmail = data?.email;

  const stateOptions = State.getStatesOfCountry('IN');

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const startEditCompany = () => {
    if (!profile) return;
    setCompanyForm({
      companyLegalName: profile.companyLegalName || '',
      employeeCount: profile.employeeCount?.toString() || '',
      gstin: profile.gstin || '',
      adminName: profile.adminName || '',
      adminContact: profile.adminContact || '',
      adminEmail: profile.adminEmail || '',
    });
    setEditingSection('company');
  };

  const saveCompanyDetails = async () => {
    try {
      setSaving(true);
      await axiosInstance.put('corporate', {
        companyLegalName: companyForm.companyLegalName,
        employeeCount: parseInt(companyForm.employeeCount),
        gstin: companyForm.gstin,
        adminName: companyForm.adminName,
        adminContact: companyForm.adminContact,
        adminEmail: companyForm.adminEmail,
      });
      
      await queryClient.invalidateQueries({ queryKey: ['corporateProfile'] });
      setEditingSection(null);
      Alert.alert('Success', 'Company details updated successfully');
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update details');
    } finally {
      setSaving(false);
    }
  };

  const addAddress = async () => {
    if (!addressForm.address || !addressForm.state || !addressForm.city || !addressForm.pincode) {
      Alert.alert('Error', 'All fields are required');
      return;
    }

    if (addressForm.pincode.length !== 6) {
      Alert.alert('Error', 'Pincode must be 6 digits');
      return;
    }

    try {
      setSaving(true);
      const stateName = stateOptions.find(s => s.isoCode === addressForm.state)?.name;
      const combinedAddress = [
        addressForm.address.trim(),
        addressForm.city.trim(),
        stateName,
        addressForm.pincode
      ].filter(Boolean).join(', ');

      const endpoint = addressForm.type === 'billing' 
        ? 'corporate/billingaddress' 
        : 'corporate/deliveryaddress';
      
      const payload = addressForm.type === 'billing'
        ? { billingAddress: combinedAddress }
        : { deliveryAddress: combinedAddress };

      await axiosInstance.post(endpoint, payload);
      
      await queryClient.invalidateQueries({ queryKey: ['corporateProfile'] });
      setEditingSection(null);
      setAddressForm({ address: '', state: '', city: '', pincode: '', type: 'delivery' });
      Alert.alert('Success', 'Address added successfully');
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to add address');
    } finally {
      setSaving(false);
    }
  };

  const addLevel = async () => {
    if (!levelForm.level || !levelForm.name || !levelForm.email || 
        !levelForm.designation || !levelForm.contact) {
      Alert.alert('Error', 'All fields are required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(levelForm.email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      setSaving(true);
      const apiLevel = levelForm.level === '1' ? 'level1' : 'level2';
      
      await axiosInstance.post('corporate/level', {
        level: apiLevel,
        name: levelForm.name,
        email: levelForm.email,
        designation: levelForm.designation,
        contactNo: levelForm.contact,
      });
      
      await queryClient.invalidateQueries({ queryKey: ['corporateProfile'] });
      setEditingSection(null);
      setLevelForm({ level: '1', name: '', email: '', designation: '', contact: '' });
      Alert.alert('Success', 'Level added successfully');
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to add level');
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditingSection(null);
    setAddressForm({ address: '', state: '', city: '', pincode: '', type: 'delivery' });
    setLevelForm({ level: '1', name: '', email: '', designation: '', contact: '' });
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="text-gray-600 mt-4 text-base">Loading profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 p-6">
        <Building2 size={64} color="#d1d5db" />
        <Text className="text-gray-500 mt-4 text-base">No profile data available</Text>
      </View>
    );
  }

  const approvalHierarchy = isLevel1
    ? profile.approvalHierarchy
    : isLevel2
    ? profile.approvalHierarchy.filter(l => l.email === userEmail)
    : [];

  const deliveryAddresses = Array.isArray(profile.deliveryAddress) ? profile.deliveryAddress : [];
  const billingAddresses = Array.isArray(profile.billingAddress) ? profile.billingAddress : [];

  return (
    <ScrollView 
      className="flex-1 bg-gray-50"
      refreshControl={
        <RefreshControl 
          refreshing={isRefetching} 
          onRefresh={refetch}
          tintColor="#3b82f6"
        />
      }
    >
      {/* Header */}
      <View className="bg-blue-600 px-6 pt-12 pb-8">
        <Text className="text-2xl font-bold text-white">My Profile</Text>
        <Text className="text-blue-100 mt-1">Manage your company information</Text>
      </View>

      {/* Company Information Card */}
      <View className="mx-4 mt-4 bg-white rounded-2xl shadow-sm">
        <TouchableOpacity 
          onPress={() => toggleSection('company')}
          className="flex-row items-center justify-between p-5 border-b border-gray-100"
        >
          <View className="flex-row items-center flex-1">
            <View className="w-10 h-10 bg-blue-100 rounded-xl items-center justify-center">
              <Building2 size={20} color="#3b82f6" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-lg font-bold text-gray-900">Company Information</Text>
              <Text className="text-sm text-gray-500">Business details</Text>
            </View>
          </View>
          <View className="flex-row items-center">
            {isLevel1 && editingSection !== 'company' && (
              <TouchableOpacity 
                onPress={(e) => {
                  e.stopPropagation();
                  startEditCompany();
                }}
                className="mr-2 w-9 h-9 bg-blue-50 rounded-lg items-center justify-center"
              >
                <Edit3 size={18} color="#3b82f6" />
              </TouchableOpacity>
            )}
            {expandedSections.company ? (
              <ChevronUp size={20} color="#9ca3af" />
            ) : (
              <ChevronDown size={20} color="#9ca3af" />
            )}
          </View>
        </TouchableOpacity>

        {expandedSections.company && (
          <View className="p-5">
            {editingSection === 'company' ? (
              <View>
                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Company Legal Name *
                  </Text>
                  <TextInput
                    value={companyForm.companyLegalName}
                    onChangeText={(text) => setCompanyForm(prev => ({ ...prev, companyLegalName: text }))}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                    placeholder="Enter company name"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Employee Count *
                  </Text>
                  <TextInput
                    value={companyForm.employeeCount}
                    onChangeText={(text) => setCompanyForm(prev => ({ ...prev, employeeCount: text.replace(/[^0-9]/g, '') }))}
                    keyboardType="numeric"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                    placeholder="Enter employee count"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">GSTIN *</Text>
                  <TextInput
                    value={companyForm.gstin}
                    onChangeText={(text) => setCompanyForm(prev => ({ ...prev, gstin: text.toUpperCase() }))}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                    placeholder="Enter GSTIN"
                    placeholderTextColor="#9ca3af"
                    autoCapitalize="characters"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Admin Name *
                  </Text>
                  <TextInput
                    value={companyForm.adminName}
                    onChangeText={(text) => setCompanyForm(prev => ({ ...prev, adminName: text }))}
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                    placeholder="Enter admin name"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Admin Contact *
                  </Text>
                  <TextInput
                    value={companyForm.adminContact}
                    onChangeText={(text) => setCompanyForm(prev => ({ ...prev, adminContact: text.replace(/[^0-9]/g, '') }))}
                    keyboardType="phone-pad"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                    placeholder="Enter contact number"
                    placeholderTextColor="#9ca3af"
                    maxLength={10}
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Admin Email *
                  </Text>
                  <TextInput
                    value={companyForm.adminEmail}
                    onChangeText={(text) => setCompanyForm(prev => ({ ...prev, adminEmail: text.toLowerCase() }))}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                    placeholder="Enter email address"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="flex-row gap-3 mt-2">
                  <TouchableOpacity
                    onPress={cancelEdit}
                    disabled={saving}
                    className="flex-1 bg-gray-100 py-3.5 rounded-xl"
                  >
                    <Text className="text-center text-gray-700 font-semibold text-base">
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={saveCompanyDetails}
                    disabled={saving}
                    className="flex-1 bg-blue-600 py-3.5 rounded-xl shadow-sm"
                  >
                    {saving ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text className="text-center text-white font-semibold text-base">
                        Save Changes
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View>
                <InfoRow 
                  icon={<Building2 size={16} color="#6b7280" />}
                  label="Company Legal Name"
                  value={profile.companyLegalName}
                />
                <InfoRow 
                  icon={<Users size={16} color="#6b7280" />}
                  label="Employee Count"
                  value={profile.employeeCount}
                />
                <InfoRow 
                  icon={<FileText size={16} color="#6b7280" />}
                  label="GSTIN"
                  value={profile.gstin}
                />
                <InfoRow 
                  icon={<Mail size={16} color="#6b7280" />}
                  label="Admin Name"
                  value={profile.adminName}
                />
                <InfoRow 
                  icon={<Phone size={16} color="#6b7280" />}
                  label="Admin Contact"
                  value={profile.adminContact}
                />
                <InfoRow 
                  icon={<Mail size={16} color="#6b7280" />}
                  label="Admin Email"
                  value={profile.adminEmail}
                  isLast
                />
              </View>
            )}
          </View>
        )}
      </View>

      {/* Approval Hierarchy Card */}
      <View className="mx-4 mt-4 bg-white rounded-2xl shadow-sm">
        <TouchableOpacity 
          onPress={() => toggleSection('approval')}
          className="flex-row items-center justify-between p-5 border-b border-gray-100"
        >
          <View className="flex-row items-center flex-1">
            <View className="w-10 h-10 bg-purple-100 rounded-xl items-center justify-center">
              <UserCheck size={20} color="#9333ea" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-lg font-bold text-gray-900">
                Approval Hierarchy
              </Text>
              <Text className="text-sm text-gray-500">
                {approvalHierarchy.length} {approvalHierarchy.length === 1 ? 'member' : 'members'}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center">
            {isLevel1 && editingSection !== 'level' && (
              <TouchableOpacity 
                onPress={(e) => {
                  e.stopPropagation();
                  setEditingSection('level');
                }}
                className="mr-2 w-9 h-9 bg-purple-50 rounded-lg items-center justify-center"
              >
                <Plus size={18} color="#9333ea" />
              </TouchableOpacity>
            )}
            {expandedSections.approval ? (
              <ChevronUp size={20} color="#9ca3af" />
            ) : (
              <ChevronDown size={20} color="#9ca3af" />
            )}
          </View>
        </TouchableOpacity>

        {expandedSections.approval && (
          <View className="p-5">
            {editingSection === 'level' && (
              <View className="mb-4 p-4 bg-purple-50 rounded-xl">
                <Text className="text-base font-bold text-gray-900 mb-4">Add New Level</Text>
                
                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Level *</Text>
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() => setLevelForm(prev => ({ ...prev, level: '1' }))}
                      className={`flex-1 py-3 rounded-xl border-2 ${
                        levelForm.level === '1' 
                          ? 'bg-purple-600 border-purple-600' 
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <Text className={`text-center font-semibold ${
                        levelForm.level === '1' ? 'text-white' : 'text-gray-700'
                      }`}>
                        Approver
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setLevelForm(prev => ({ ...prev, level: '2' }))}
                      className={`flex-1 py-3 rounded-xl border-2 ${
                        levelForm.level === '2' 
                          ? 'bg-purple-600 border-purple-600' 
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <Text className={`text-center font-semibold ${
                        levelForm.level === '2' ? 'text-white' : 'text-gray-700'
                      }`}>
                        Admin
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Name *</Text>
                  <TextInput
                    value={levelForm.name}
                    onChangeText={(text) => setLevelForm(prev => ({ ...prev, name: text }))}
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3"
                    placeholder="Enter full name"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Email *</Text>
                  <TextInput
                    value={levelForm.email}
                    onChangeText={(text) => setLevelForm(prev => ({ ...prev, email: text.toLowerCase() }))}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3"
                    placeholder="email@company.com"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Designation *</Text>
                  <TextInput
                    value={levelForm.designation}
                    onChangeText={(text) => setLevelForm(prev => ({ ...prev, designation: text }))}
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3"
                    placeholder="e.g., Manager, Director"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Contact *</Text>
                  <TextInput
                    value={levelForm.contact}
                    onChangeText={(text) => setLevelForm(prev => ({ ...prev, contact: text.replace(/[^0-9]/g, '') }))}
                    keyboardType="phone-pad"
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3"
                    placeholder="Enter phone number"
                    placeholderTextColor="#9ca3af"
                    maxLength={10}
                  />
                </View>

                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={cancelEdit}
                    disabled={saving}
                    className="flex-1 bg-white border border-gray-200 py-3 rounded-xl"
                  >
                    <Text className="text-center text-gray-700 font-semibold">Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={addLevel}
                    disabled={saving}
                    className="flex-1 bg-purple-600 py-3 rounded-xl shadow-sm"
                  >
                    {saving ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text className="text-center text-white font-semibold">Add Level</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {approvalHierarchy.length > 0 ? (
              approvalHierarchy.map((level, idx) => (
                <View 
                  key={idx} 
                  className={`p-4 ${
                    level.level === 1 ? 'bg-blue-50' : 'bg-purple-50'
                  } rounded-xl ${idx < approvalHierarchy.length - 1 ? 'mb-3' : ''}`}
                >
                  <View className="flex-row items-center mb-3">
                    <View className={`px-3 py-1 rounded-full ${
                      level.level === 1 ? 'bg-blue-600' : 'bg-purple-600'
                    }`}>
                      <Text className="text-xs font-bold text-white">
                        {level.level === 1 ? 'APPROVER' : 'ADMIN'}
                      </Text>
                    </View>
                  </View>
                  <View>
                    <View className="flex-row py-2">
                      <Text className="text-xs text-gray-600 w-24">Name</Text>
                      <Text className="flex-1 text-sm font-medium text-gray-900">
                        {level.name || '—'}
                      </Text>
                    </View>
                    <View className="flex-row py-2">
                      <Text className="text-xs text-gray-600 w-24">Email</Text>
                      <Text className="flex-1 text-sm text-gray-900">
                        {level.email || '—'}
                      </Text>
                    </View>
                    <View className="flex-row py-2">
                      <Text className="text-xs text-gray-600 w-24">Contact</Text>
                      <Text className="flex-1 text-sm text-gray-900">
                        {level.contact || '—'}
                      </Text>
                    </View>
                    <View className="flex-row py-2">
                      <Text className="text-xs text-gray-600 w-24">Designation</Text>
                      <Text className="flex-1 text-sm text-gray-900">
                        {level.designation || '—'}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View className="py-8 items-center">
                <UserCheck size={48} color="#d1d5db" />
                <Text className="text-gray-500 mt-3 text-center">
                  No approval hierarchy configured
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Addresses Card */}
      <View className="mx-4 mt-4 mb-6 bg-white rounded-2xl shadow-sm">
        <TouchableOpacity 
          onPress={() => toggleSection('addresses')}
          className="flex-row items-center justify-between p-5 border-b border-gray-100"
        >
          <View className="flex-row items-center flex-1">
            <View className="w-10 h-10 bg-green-100 rounded-xl items-center justify-center">
              <MapPin size={20} color="#16a34a" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-lg font-bold text-gray-900">Addresses</Text>
              <Text className="text-sm text-gray-500">
                {deliveryAddresses.length + billingAddresses.length} total
              </Text>
            </View>
          </View>
          <View className="flex-row items-center">
            {editingSection !== 'address' && (
              <TouchableOpacity 
                onPress={(e) => {
                  e.stopPropagation();
                  setEditingSection('address');
                }}
                className="mr-2 w-9 h-9 bg-green-50 rounded-lg items-center justify-center"
              >
                <Plus size={18} color="#16a34a" />
              </TouchableOpacity>
            )}
            {expandedSections.addresses ? (
              <ChevronUp size={20} color="#9ca3af" />
            ) : (
              <ChevronDown size={20} color="#9ca3af" />
            )}
          </View>
        </TouchableOpacity>

        {expandedSections.addresses && (
          <View className="p-5">
            {editingSection === 'address' && (
              <View className="mb-4 p-4 bg-green-50 rounded-xl">
                <Text className="text-base font-bold text-gray-900 mb-4">Add New Address</Text>
                
                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Type *</Text>
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() => setAddressForm(prev => ({ ...prev, type: 'delivery' }))}
                      className={`flex-1 py-3 rounded-xl border-2 ${
                        addressForm.type === 'delivery' 
                          ? 'bg-green-600 border-green-600' 
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <Text className={`text-center font-semibold ${
                        addressForm.type === 'delivery' ? 'text-white' : 'text-gray-700'
                      }`}>
                        Delivery
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setAddressForm(prev => ({ ...prev, type: 'billing' }))}
                      className={`flex-1 py-3 rounded-xl border-2 ${
                        addressForm.type === 'billing' 
                          ? 'bg-green-600 border-green-600' 
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <Text className={`text-center font-semibold ${
                        addressForm.type === 'billing' ? 'text-white' : 'text-gray-700'
                      }`}>
                        Billing
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Street Address *
                  </Text>
                  <TextInput
                    value={addressForm.address}
                    onChangeText={(text) => setAddressForm(prev => ({ ...prev, address: text }))}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3"
                    placeholder="Enter complete street address"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    State (ISO Code) *
                  </Text>
                  <TextInput
                    value={addressForm.state}
                    onChangeText={(text) => setAddressForm(prev => ({ 
                      ...prev, 
                      state: text.toUpperCase(),
                      city: '' 
                    }))}
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3"
                    placeholder="e.g., HR for Haryana"
                    placeholderTextColor="#9ca3af"
                    maxLength={2}
                    autoCapitalize="characters"
                  />
                  <Text className="text-xs text-gray-500 mt-1">
                    Enter 2-letter state code (e.g., DL, MH, KA)
                  </Text>
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">City *</Text>
                  <TextInput
                    value={addressForm.city}
                    onChangeText={(text) => setAddressForm(prev => ({ ...prev, city: text }))}
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3"
                    placeholder="Enter city name"
                    placeholderTextColor="#9ca3af"
                    editable={addressForm.state.length === 2}
                  />
                  {addressForm.state.length < 2 && (
                    <Text className="text-xs text-gray-500 mt-1">
                      Please select state first
                    </Text>
                  )}
                </View>

                <View className="mb-4">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">Pincode *</Text>
                  <TextInput
                    value={addressForm.pincode}
                    onChangeText={(text) => setAddressForm(prev => ({ 
                      ...prev, 
                      pincode: text.replace(/[^0-9]/g, '') 
                    }))}
                    keyboardType="numeric"
                    maxLength={6}
                    className="bg-white border border-gray-200 rounded-xl px-4 py-3"
                    placeholder="Enter 6-digit pincode"
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={cancelEdit}
                    disabled={saving}
                    className="flex-1 bg-white border border-gray-200 py-3 rounded-xl"
                  >
                    <Text className="text-center text-gray-700 font-semibold">Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={addAddress}
                    disabled={saving}
                    className="flex-1 bg-green-600 py-3 rounded-xl shadow-sm"
                  >
                    {saving ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text className="text-center text-white font-semibold">Add Address</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Delivery Addresses */}
            <View className="mb-4">
              <Text className="text-base font-bold text-gray-900 mb-3">
                Delivery Addresses ({deliveryAddresses.length})
              </Text>
              {deliveryAddresses.length > 0 ? (
                deliveryAddresses.map((addr, idx) => (
                  <View 
                    key={idx} 
                    className={`p-3 bg-blue-50 rounded-xl border-l-4 border-blue-500 ${
                      idx < deliveryAddresses.length - 1 ? 'mb-2' : ''
                    }`}
                  >
                    <View className="flex-row items-start">
                      <MapPin size={16} color="#3b82f6" style={{ marginTop: 2 }} />
                      <Text className="flex-1 text-sm text-gray-900 ml-2">
                        {addr.address || addr}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <View className="p-4 bg-gray-50 rounded-xl items-center">
                  <MapPin size={32} color="#d1d5db" />
                  <Text className="text-gray-500 mt-2 text-sm">No delivery addresses</Text>
                </View>
              )}
            </View>

            {/* Billing Addresses */}
            <View>
              <Text className="text-base font-bold text-gray-900 mb-3">
                Billing Addresses ({billingAddresses.length})
              </Text>
              {billingAddresses.length > 0 ? (
                billingAddresses.map((addr, idx) => (
                  <View 
                    key={idx} 
                    className={`p-3 bg-green-50 rounded-xl border-l-4 border-green-500 ${
                      idx < billingAddresses.length - 1 ? 'mb-2' : ''
                    }`}
                  >
                    <View className="flex-row items-start">
                      <Building2 size={16} color="#16a34a" style={{ marginTop: 2 }} />
                      <Text className="flex-1 text-sm text-gray-900 ml-2">
                        {addr.address || addr}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <View className="p-4 bg-gray-50 rounded-xl items-center">
                  <Building2 size={32} color="#d1d5db" />
                  <Text className="text-gray-500 mt-2 text-sm">No billing addresses</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Bottom Spacing */}
      <View className="h-8" />
    </ScrollView>
  );
};

// InfoRow Component for cleaner display
const InfoRow = ({ icon, label, value, isLast = false }) => (
  <View className={`flex-row py-3 ${!isLast ? 'border-b border-gray-100' : ''}`}>
    <View className="flex-row items-center flex-1">
      <View className="w-8 items-center justify-center">
        {icon}
      </View>
      <View className="flex-1 ml-2">
        <Text className="text-xs text-gray-500 mb-0.5">{label}</Text>
        <Text className="text-sm font-medium text-gray-900">
          {value || '—'}
        </Text>
      </View>
    </View>
  </View>
);

export default CorporateProfile;