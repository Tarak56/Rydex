// Emergency Contacts Screen for SAFRA App

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';
import { Card } from '../../components/Card';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EMERGENCY_CONTACTS_KEY = '@safra_emergency_contacts';

const EmergencyContactsScreen = ({ navigation }) => {
    const [contacts, setContacts] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });

    useEffect(() => {
        loadContacts();
    }, []);

    const loadContacts = async () => {
        try {
            const stored = await AsyncStorage.getItem(EMERGENCY_CONTACTS_KEY);
            if (stored) {
                setContacts(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Error loading contacts:', error);
        }
    };

    const saveContacts = async (newContacts) => {
        try {
            await AsyncStorage.setItem(EMERGENCY_CONTACTS_KEY, JSON.stringify(newContacts));
            setContacts(newContacts);
        } catch (error) {
            console.error('Error saving contacts:', error);
        }
    };

    const handleAddContact = () => {
        if (!newContact.name || !newContact.phone) {
            Alert.alert('Error', 'Please enter name and phone number');
            return;
        }

        if (contacts.length >= 5) {
            Alert.alert('Limit Reached', 'You can add up to 5 emergency contacts');
            return;
        }

        const updatedContacts = [...contacts, { ...newContact, id: Date.now().toString() }];
        saveContacts(updatedContacts);
        setNewContact({ name: '', phone: '', relation: '' });
        setShowAddForm(false);
    };

    const handleDeleteContact = (id) => {
        Alert.alert('Delete Contact', 'Are you sure you want to remove this contact?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                    const updatedContacts = contacts.filter((c) => c.id !== id);
                    saveContacts(updatedContacts);
                },
            },
        ]);
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Emergency Contacts" showBack onBack={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.description}>
                    Add up to 5 emergency contacts. These contacts will be notified when you
                    trigger an SOS alert.
                </Text>

                {contacts.length > 0 ? (
                    <Card style={styles.contactsCard}>
                        {contacts.map((contact, index) => (
                            <View
                                key={contact.id}
                                style={[
                                    styles.contactItem,
                                    index < contacts.length - 1 && styles.contactItemBorder,
                                ]}
                            >
                                <View style={styles.contactInfo}>
                                    <View style={styles.avatar}>
                                        <Ionicons name="person" size={20} color={Colors.primary} />
                                    </View>
                                    <View>
                                        <Text style={styles.contactName}>{contact.name}</Text>
                                        <Text style={styles.contactPhone}>{contact.phone}</Text>
                                        {contact.relation && (
                                            <Text style={styles.contactRelation}>
                                                {contact.relation}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                                <TouchableOpacity
                                    onPress={() => handleDeleteContact(contact.id)}
                                    style={styles.deleteBtn}
                                >
                                    <Ionicons name="trash-outline" size={20} color={Colors.error} />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </Card>
                ) : (
                    <Card style={styles.emptyCard}>
                        <Ionicons name="people-outline" size={48} color={Colors.gray300} />
                        <Text style={styles.emptyText}>No emergency contacts added</Text>
                        <Text style={styles.emptySubtext}>
                            Add contacts to notify during emergencies
                        </Text>
                    </Card>
                )}

                {showAddForm ? (
                    <Card style={styles.formCard}>
                        <Text style={styles.formTitle}>Add New Contact</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Name"
                            value={newContact.name}
                            onChangeText={(text) => setNewContact({ ...newContact, name: text })}
                            placeholderTextColor={Colors.gray400}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Phone Number"
                            value={newContact.phone}
                            onChangeText={(text) => setNewContact({ ...newContact, phone: text })}
                            keyboardType="phone-pad"
                            placeholderTextColor={Colors.gray400}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Relation (Optional)"
                            value={newContact.relation}
                            onChangeText={(text) =>
                                setNewContact({ ...newContact, relation: text })
                            }
                            placeholderTextColor={Colors.gray400}
                        />
                        <View style={styles.formButtons}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => {
                                    setShowAddForm(false);
                                    setNewContact({ name: '', phone: '', relation: '' });
                                }}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleAddContact}>
                                <Text style={styles.saveBtnText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </Card>
                ) : (
                    contacts.length < 5 && (
                        <TouchableOpacity
                            style={styles.addBtn}
                            onPress={() => setShowAddForm(true)}
                        >
                            <Ionicons name="add-circle" size={24} color={Colors.white} />
                            <Text style={styles.addBtnText}>Add Emergency Contact</Text>
                        </TouchableOpacity>
                    )
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20 },
    description: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginBottom: 20,
        lineHeight: 20,
    },
    contactsCard: { borderRadius: 16 },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    contactItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.gray100,
    },
    contactInfo: { flexDirection: 'row', alignItems: 'center' },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    contactName: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
    contactPhone: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
    contactRelation: { fontSize: 12, color: Colors.primary, marginTop: 2 },
    deleteBtn: { padding: 8 },
    emptyCard: {
        borderRadius: 16,
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textSecondary,
        marginTop: 12,
    },
    emptySubtext: {
        fontSize: 14,
        color: Colors.gray400,
        marginTop: 4,
    },
    formCard: { borderRadius: 16, marginTop: 20 },
    formTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 16,
    },
    input: {
        backgroundColor: Colors.gray50,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        marginBottom: 12,
        color: Colors.textPrimary,
    },
    formButtons: { flexDirection: 'row', marginTop: 8 },
    cancelBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: Colors.gray100,
        marginRight: 8,
        alignItems: 'center',
    },
    cancelBtnText: { fontSize: 16, fontWeight: '600', color: Colors.textSecondary },
    saveBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        backgroundColor: Colors.primary,
        marginLeft: 8,
        alignItems: 'center',
    },
    saveBtnText: { fontSize: 16, fontWeight: '600', color: Colors.white },
    addBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 12,
        marginTop: 20,
    },
    addBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.white,
        marginLeft: 8,
    },
});

export default EmergencyContactsScreen;
