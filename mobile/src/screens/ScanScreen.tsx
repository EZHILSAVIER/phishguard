// Re-exporting EmailScannerScreen logic but adapted for new UI concept
// Ideally we would merge EmailScannerScreen functionality here or make this the hub
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import EmailScannerScreen from './EmailScannerScreen';

// For now, let's reuse the EmailScannerScreen logic but wrap it or point to it.
// The user wants a "Scan" tab. This could be a top-tab navigator (Email | Link)
// Or just the EmailScanner for now.

export default function ScanScreen() {
    return <EmailScannerScreen />;
}
