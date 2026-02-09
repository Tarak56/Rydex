// Video Recorder Component for SAFRA App
// Background video recording for safety evidence

import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Camera, CameraType } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import VideoRecordingService from '../services/VideoRecordingService';

const VideoRecorder = ({ isRecording, sosId, userData, onRecordingComplete }) => {
    const cameraRef = useRef(null);
    const [hasPermission, setHasPermission] = useState(null);
    const [recordingStatus, setRecordingStatus] = useState('idle'); // idle, recording, uploading, complete

    useEffect(() => {
        // Request camera permissions on mount
        (async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');
        })();
    }, []);

    useEffect(() => {
        if (isRecording && hasPermission && cameraRef.current) {
            startRecording();
        }
    }, [isRecording, hasPermission]);

    const startRecording = async () => {
        try {
            setRecordingStatus('recording');

            const result = await VideoRecordingService.startRecording(
                cameraRef.current,
                sosId,
                userData
            );

            if (result.success) {
                console.log('Video recording started');
            } else {
                console.error('Failed to start recording:', result.error);
                setRecordingStatus('idle');
                if (onRecordingComplete) {
                    onRecordingComplete({ success: false, error: result.error });
                }
            }
        } catch (error) {
            console.error('Recording error:', error);
            setRecordingStatus('idle');
            if (onRecordingComplete) {
                onRecordingComplete({ success: false, error: error.message });
            }
        }
    };

    const handleRecordingComplete = async () => {
        try {
            setRecordingStatus('uploading');

            const result = await VideoRecordingService.stopRecording(
                cameraRef.current,
                sosId,
                userData
            );

            setRecordingStatus('complete');

            if (onRecordingComplete) {
                onRecordingComplete(result);
            }
        } catch (error) {
            console.error('Stop recording error:', error);
            setRecordingStatus('idle');
            if (onRecordingComplete) {
                onRecordingComplete({ success: false, error: error.message });
            }
        }
    };

    if (hasPermission === null) {
        return null; // Still requesting permissions
    }

    if (hasPermission === false) {
        return null; // No permission, silent fail
    }

    if (!isRecording) {
        return null; // Not recording
    }

    return (
        <View style={styles.container}>
            {/* Hidden camera view - records in background */}
            <Camera
                ref={cameraRef}
                style={styles.camera}
                type={CameraType.back}
                onRecordingComplete={handleRecordingComplete}
            />

            {/* Recording indicator */}
            <View style={styles.indicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>
                    {recordingStatus === 'recording' ? 'Recording Safety Video' :
                        recordingStatus === 'uploading' ? 'Uploading Video' :
                            recordingStatus === 'complete' ? 'Video Saved' : 'Preparing...'}
                </Text>
                <Ionicons
                    name={recordingStatus === 'complete' ? 'checkmark-circle' : 'videocam'}
                    size={16}
                    color={Colors.white}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
    },
    camera: {
        width: 1,
        height: 1,
        opacity: 0,
    },
    indicator: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(220, 38, 38, 0.9)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
        alignSelf: 'center',
        gap: 8,
    },
    recordingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.white,
    },
    recordingText: {
        color: Colors.white,
        fontSize: 12,
        fontWeight: '600',
    },
});

export default VideoRecorder;
