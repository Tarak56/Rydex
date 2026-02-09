// Safety Videos Screen for SAFRA App
// View and manage recorded safety videos

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    RefreshControl,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import {
    collection,
    query,
    where,
    orderBy,
    getDocs,
    deleteDoc,
    doc,
} from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from '../../services/firebase';
import { COLLECTIONS } from '../../constants/Config';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';
import { PulseLoading } from '../../components/LoadingSpinner';

const SafetyVideosScreen = ({ navigation }) => {
    const { userData } = useAuth();
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedVideo, setSelectedVideo] = useState(null);

    useEffect(() => {
        loadVideos();
    }, []);

    const loadVideos = async () => {
        try {
            const videosQuery = query(
                collection(db, COLLECTIONS.SAFETY_VIDEOS),
                where('userId', '==', userData.uid),
                orderBy('createdAt', 'desc')
            );

            const snapshot = await getDocs(videosQuery);
            const videosList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            setVideos(videosList);
        } catch (error) {
            console.error('Load Videos Error:', error);
            Alert.alert('Error', 'Failed to load safety videos');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadVideos();
    };

    const handleDeleteVideo = (video) => {
        Alert.alert(
            'Delete Video',
            'Are you sure you want to delete this safety video? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteVideo(video),
                },
            ]
        );
    };

    const deleteVideo = async (video) => {
        try {
            // Delete from Firestore
            await deleteDoc(doc(db, COLLECTIONS.SAFETY_VIDEOS, video.id));

            // Delete from Storage
            if (video.storagePath) {
                const storageRef = ref(storage, video.storagePath);
                await deleteObject(storageRef);
            }

            // Update local state
            setVideos(videos.filter(v => v.id !== video.id));

            Alert.alert('Success', 'Video deleted successfully');
        } catch (error) {
            console.error('Delete Video Error:', error);
            Alert.alert('Error', 'Failed to delete video');
        }
    };

    const handlePlayVideo = (video) => {
        setSelectedVideo(video);
    };

    const handleCloseVideo = () => {
        setSelectedVideo(null);
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return 'Unknown date';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleString();
    };

    const renderVideoItem = ({ item }) => (
        <View style={styles.videoCard}>
            <View style={styles.videoInfo}>
                <View style={styles.videoHeader}>
                    <Ionicons name="videocam" size={24} color={Colors.primary} />
                    <View style={styles.videoDetails}>
                        <Text style={styles.videoDate}>{formatDate(item.createdAt)}</Text>
                        <Text style={styles.videoDuration}>
                            Duration: {item.duration || 30} seconds
                        </Text>
                        {item.sosId && (
                            <Text style={styles.sosLink}>Linked to SOS Alert</Text>
                        )}
                    </View>
                </View>

                <View style={styles.videoActions}>
                    <TouchableOpacity
                        style={[styles.actionBtn, styles.playBtn]}
                        onPress={() => handlePlayVideo(item)}
                    >
                        <Ionicons name="play" size={20} color={Colors.white} />
                        <Text style={styles.actionBtnText}>Play</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionBtn, styles.deleteBtn]}
                        onPress={() => handleDeleteVideo(item)}
                    >
                        <Ionicons name="trash" size={20} color={Colors.white} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.container}>
                <Header title="Safety Videos" showBack onBackPress={() => navigation.goBack()} />
                <PulseLoading visible={true} message="Loading videos..." />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Header title="Safety Videos" showBack onBackPress={() => navigation.goBack()} />

            {videos.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="videocam-off" size={64} color={Colors.textSecondary} />
                    <Text style={styles.emptyTitle}>No Safety Videos</Text>
                    <Text style={styles.emptyText}>
                        Safety videos are automatically recorded when you trigger an SOS alert
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={videos}
                    renderItem={renderVideoItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                />
            )}

            {/* Video Player Modal */}
            {selectedVideo && (
                <View style={styles.videoModal}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Safety Video</Text>
                            <TouchableOpacity onPress={handleCloseVideo}>
                                <Ionicons name="close" size={28} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <Video
                            source={{ uri: selectedVideo.videoUrl }}
                            style={styles.video}
                            useNativeControls
                            resizeMode={ResizeMode.CONTAIN}
                            shouldPlay
                        />

                        <View style={styles.videoMetadata}>
                            <Text style={styles.metadataText}>
                                Recorded: {formatDate(selectedVideo.createdAt)}
                            </Text>
                            {selectedVideo.sosId && (
                                <Text style={styles.metadataText}>
                                    SOS Alert ID: {selectedVideo.sosId}
                                </Text>
                            )}
                        </View>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    list: {
        padding: 20,
    },
    videoCard: {
        backgroundColor: Colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    videoInfo: {
        gap: 12,
    },
    videoHeader: {
        flexDirection: 'row',
        gap: 12,
    },
    videoDetails: {
        flex: 1,
    },
    videoDate: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    videoDuration: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    sosLink: {
        fontSize: 12,
        color: Colors.sos,
        marginTop: 4,
        fontWeight: '500',
    },
    videoActions: {
        flexDirection: 'row',
        gap: 12,
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        gap: 6,
    },
    playBtn: {
        backgroundColor: Colors.primary,
        flex: 1,
        justifyContent: 'center',
    },
    deleteBtn: {
        backgroundColor: Colors.danger,
        paddingHorizontal: 16,
    },
    actionBtnText: {
        color: Colors.white,
        fontWeight: '600',
        fontSize: 14,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginTop: 16,
        color: Colors.text,
    },
    emptyText: {
        fontSize: 14,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },
    videoModal: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: Colors.white,
        borderRadius: 12,
        overflow: 'hidden',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text,
    },
    video: {
        width: '100%',
        height: 300,
        backgroundColor: '#000',
    },
    videoMetadata: {
        padding: 16,
        gap: 8,
    },
    metadataText: {
        fontSize: 14,
        color: Colors.textSecondary,
    },
});

export default SafetyVideosScreen;
