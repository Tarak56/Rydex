// Video Recording Service for SAFRA App
// Handles automatic video recording for safety evidence

import { Camera } from 'expo-camera';
import * as FileSystem from 'expo-file-system';
import {
    ref,
    uploadBytesResumable,
    getDownloadURL,
} from 'firebase/storage';
import {
    collection,
    addDoc,
    updateDoc,
    doc,
    serverTimestamp,
} from 'firebase/firestore';
import { db, storage } from './firebase';
import { COLLECTIONS } from '../constants/Config';

class VideoRecordingService {
    constructor() {
        this.isRecording = false;
        this.currentRecording = null;
        this.recordingDuration = 30000; // 30 seconds default
    }

    // Request camera permissions
    async requestPermissions() {
        try {
            const { status } = await Camera.requestCameraPermissionsAsync();
            if (status !== 'granted') {
                throw new Error('Camera permission not granted');
            }
            return { success: true };
        } catch (error) {
            console.error('Camera Permission Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Start video recording
    async startRecording(cameraRef, sosId, userData) {
        try {
            if (!cameraRef || this.isRecording) {
                return { success: false, error: 'Camera not ready or already recording' };
            }

            // Check permissions
            const permissionResult = await this.requestPermissions();
            if (!permissionResult.success) {
                return permissionResult;
            }

            this.isRecording = true;
            
            // Start recording
            const videoRecordPromise = cameraRef.recordAsync({
                maxDuration: this.recordingDuration / 1000, // Convert to seconds
                quality: Camera.Constants.VideoQuality['720p'],
                mute: false,
            });

            // Auto-stop after duration
            setTimeout(() => {
                if (this.isRecording && cameraRef) {
                    this.stopRecording(cameraRef, sosId, userData);
                }
            }, this.recordingDuration);

            this.currentRecording = { cameraRef, sosId, userData, promise: videoRecordPromise };

            return { success: true, message: 'Recording started' };
        } catch (error) {
            console.error('Start Recording Error:', error);
            this.isRecording = false;
            return { success: false, error: error.message };
        }
    }

    // Stop video recording
    async stopRecording(cameraRef, sosId, userData) {
        try {
            if (!this.isRecording || !cameraRef) {
                return { success: false, error: 'Not currently recording' };
            }

            cameraRef.stopRecording();
            this.isRecording = false;

            // Wait for the recording to complete
            if (this.currentRecording?.promise) {
                const video = await this.currentRecording.promise;
                
                if (video && video.uri) {
                    // Upload video to Firebase Storage
                    const uploadResult = await this.uploadVideoToStorage(
                        video.uri,
                        sosId,
                        userData
                    );
                    
                    return uploadResult;
                }
            }

            return { success: false, error: 'No video data' };
        } catch (error) {
            console.error('Stop Recording Error:', error);
            this.isRecording = false;
            return { success: false, error: error.message };
        }
    }

    // Upload video to Firebase Storage
    async uploadVideoToStorage(videoUri, sosId, userData) {
        try {
            // Generate unique filename
            const timestamp = Date.now();
            const filename = `safety_video_${sosId}_${timestamp}.mp4`;
            const storagePath = `safety-videos/${userData.uid}/${filename}`;

            // Read the video file
            const videoBlob = await this.uriToBlob(videoUri);

            // Create storage reference
            const storageRef = ref(storage, storagePath);

            // Upload with progress tracking
            const uploadTask = uploadBytesResumable(storageRef, videoBlob, {
                contentType: 'video/mp4',
            });

            return new Promise((resolve, reject) => {
                uploadTask.on(
                    'state_changed',
                    (snapshot) => {
                        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                        console.log(`Upload progress: ${progress}%`);
                    },
                    (error) => {
                        console.error('Upload Error:', error);
                        reject({ success: false, error: error.message });
                    },
                    async () => {
                        // Upload complete - get download URL
                        try {
                            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                            
                            // Save video metadata to Firestore
                            const videoData = await this.saveVideoMetadata(
                                sosId,
                                downloadURL,
                                storagePath,
                                userData
                            );

                            // Clean up local file
                            await FileSystem.deleteAsync(videoUri, { idempotent: true });

                            resolve({
                                success: true,
                                videoUrl: downloadURL,
                                videoId: videoData.id,
                            });
                        } catch (error) {
                            reject({ success: false, error: error.message });
                        }
                    }
                );
            });
        } catch (error) {
            console.error('Upload Video Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Convert URI to Blob for upload
    async uriToBlob(uri) {
        const response = await fetch(uri);
        const blob = await response.blob();
        return blob;
    }

    // Save video metadata to Firestore
    async saveVideoMetadata(sosId, videoUrl, storagePath, userData) {
        try {
            const videoDoc = await addDoc(collection(db, COLLECTIONS.SAFETY_VIDEOS || 'safetyVideos'), {
                sosId: sosId,
                userId: userData.uid,
                userName: userData.fullName,
                videoUrl: videoUrl,
                storagePath: storagePath,
                duration: this.recordingDuration / 1000, // seconds
                createdAt: serverTimestamp(),
            });

            // Update SOS alert with video reference
            if (sosId) {
                const sosRef = doc(db, COLLECTIONS.SOS_ALERTS, sosId);
                await updateDoc(sosRef, {
                    hasVideo: true,
                    videoId: videoDoc.id,
                    videoUrl: videoUrl,
                });
            }

            return { id: videoDoc.id, url: videoUrl };
        } catch (error) {
            console.error('Save Video Metadata Error:', error);
            throw error;
        }
    }

    // Set recording duration
    setRecordingDuration(durationMs) {
        this.recordingDuration = durationMs;
    }

    // Get recording status
    getRecordingStatus() {
        return {
            isRecording: this.isRecording,
            duration: this.recordingDuration,
        };
    }
}

export default new VideoRecordingService();
