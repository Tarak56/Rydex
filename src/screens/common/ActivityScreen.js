// Activity / Ride History Screen

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import RideService from '../../services/RideService';
import Header from '../../components/Header';
import { RideHistoryCard } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const ActivityScreen = ({ navigation }) => {
    const { user, userRole } = useAuth();
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, completed, cancelled

    useEffect(() => {
        loadRides();
    }, []);

    const loadRides = async () => {
        try {
            const history = userRole === 'rider'
                ? await RideService.getRiderRideHistory(user.uid)
                : await RideService.getUserRideHistory(user.uid);
            setRides(history);
        } catch (e) {
            console.error('Load rides error:', e);
        } finally {
            setLoading(false);
        }
    };

    const filteredRides = rides.filter((ride) => {
        if (filter === 'all') return true;
        return ride.status === filter;
    });

    const filters = [
        { id: 'all', label: 'All' },
        { id: 'completed', label: 'Completed' },
        { id: 'cancelled', label: 'Cancelled' },
    ];

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Ride History" showBack onBackPress={() => navigation.goBack()} />

            {/* Filters */}
            <View style={styles.filters}>
                {filters.map((f) => (
                    <TouchableOpacity
                        key={f.id}
                        style={[styles.filterBtn, filter === f.id && styles.filterBtnActive]}
                        onPress={() => setFilter(f.id)}
                    >
                        <Text style={[styles.filterText, filter === f.id && styles.filterTextActive]}>{f.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {loading ? (
                <LoadingSpinner />
            ) : filteredRides.length === 0 ? (
                <View style={styles.empty}>
                    <Ionicons name="car-outline" size={64} color={Colors.gray300} />
                    <Text style={styles.emptyTitle}>No rides yet</Text>
                    <Text style={styles.emptyText}>Your ride history will appear here</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredRides}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <RideHistoryCard ride={item} onPress={() => navigation.getParent()?.navigate('RideDetails', { ride: item })} />
                    )}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    filters: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 16 },
    filterBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.gray100 },
    filterBtnActive: { backgroundColor: Colors.primary },
    filterText: { color: Colors.textSecondary, fontWeight: '600' },
    filterTextActive: { color: Colors.white },
    list: { padding: 20, paddingTop: 0 },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginTop: 16 },
    emptyText: { color: Colors.textSecondary, marginTop: 8 },
});

export default ActivityScreen;

