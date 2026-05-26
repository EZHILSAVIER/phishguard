import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Linking, ScrollView, StatusBar, useWindowDimensions, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EducationService } from '../services/api';

const LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada'];

interface VideoItem {
    id: string;
    title: string;
    publishedAt?: string;
    channelTitle?: string;
}

// Generates consistent mock metadata based on the video string ID
const generateMockMetadata = (videoId: string, language: string, realPublishedAt?: string, realChannelTitle?: string) => {
    let hash = 0;
    for (let i = 0; i < videoId.length; i++) hash = videoId.charCodeAt(i) + ((hash << 5) - hash);
    const absHash = Math.abs(hash);

    const views = ['12K', '45K', '1.2M', '890K', '6.5M', '302K', '54K'][absHash % 7];
    
    let timeAgo = ['2 days ago', '1 week ago', '1 month ago', '4 months ago', '1 year ago', '2 years ago'][absHash % 6];
    if (realPublishedAt) {
        const date = new Date(realPublishedAt);
        timeAgo = date.toLocaleDateString();
    }
    
    const minutes = 2 + (absHash % 15);
    const seconds = String(absHash % 60).padStart(2, '0');
    const duration = `${minutes}:${seconds}`;

    const channelNames = [
        `${language} Tech`, 
        'Cyber Awareness', 
        'InfoSec Daily', 
        'Security Quotient', 
        'Digital Safety', 
        'Tech Shield', 
        `${language} InfoSec`
    ];
    const channelName = realChannelTitle || channelNames[absHash % channelNames.length];
    
    const colorsList = ['#E53935', '#D81B60', '#8E24AA', '#5E35B1', '#3949AB', '#1E88E5', '#039BE5', '#00ACC1', '#00897B'];
    const channelColor = colorsList[absHash % colorsList.length];

    return { views, timeAgo, duration, channelName, channelColor };
};

const DesktopSidebar = () => {
    return (
        <ScrollView style={styles.desktopSidebar} showsVerticalScrollIndicator={false}>
            <TouchableOpacity style={styles.sidebarItem}>
                <Ionicons name="home" size={22} color="#0F0F0F" />
                <Text style={[styles.sidebarItemText, {fontWeight: '500'}]}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sidebarItem}>
                <Ionicons name="flash-outline" size={22} color="#0F0F0F" />
                <Text style={styles.sidebarItemText}>Shorts</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.sidebarItem, styles.sidebarItemActive]}>
                <Ionicons name="play-circle" size={22} color="#0F0F0F" />
                <Text style={[styles.sidebarItemText, {fontWeight: '500'}]}>CyberTube</Text>
            </TouchableOpacity>
            <View style={styles.sidebarDivider} />
            <TouchableOpacity style={styles.sidebarItem}>
                <Text style={styles.sidebarSectionTitle}>You</Text>
                <Ionicons name="chevron-forward" size={16} color="#0F0F0F" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.sidebarItem}>
                <Ionicons name="time-outline" size={22} color="#0F0F0F" />
                <Text style={styles.sidebarItemText}>History</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sidebarItem}>
                <Ionicons name="list-outline" size={22} color="#0F0F0F" />
                <Text style={styles.sidebarItemText}>Playlists</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sidebarItem}>
                <Ionicons name="time-outline" size={22} color="#0F0F0F" />
                <Text style={styles.sidebarItemText}>Watch Later</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.sidebarItem}>
                <Ionicons name="thumbs-up-outline" size={22} color="#0F0F0F" />
                <Text style={styles.sidebarItemText}>Liked Videos</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

export const LearnScreen = () => {
    const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
    const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
    const [videos, setVideos] = useState<VideoItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const { width } = useWindowDimensions();
    
    // Determine layout based on width
    const isDesktop = width >= 768;
    
    // Calculate columns: 
    // - Desktop (768+) gets at least 2 columns, large gets 3 or 4 based on width.
    // - Mobile gets 1 column.
    // Subtract sidebar width (240px) if desktop AND sidebar is open.
    const availableWidth = (isDesktop && isSidebarOpen) ? width - 240 : width;
    const numColumns = isDesktop ? Math.max(2, Math.floor(availableWidth / 320)) : 1;

    useEffect(() => {
        let isMounted = true;
        const fetchVideos = async () => {
            setLoading(true);
            try {
                const fetchedVideos = await EducationService.getVideos(selectedLanguage);
                if (isMounted) {
                    setVideos(fetchedVideos);
                }
            } catch (error) {
                console.error('Error fetching videos', error);
                if (isMounted) setVideos([]);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchVideos();
        return () => {
            isMounted = false;
        };
    }, [selectedLanguage]);

    const handleVideoPress = (videoId: string) => {
        const url = `https://www.youtube.com/watch?v=${videoId}`;
        Linking.canOpenURL(url).then(supported => {
            if (supported) {
                Linking.openURL(url);
            } else {
                console.log("Don't know how to open URI: " + url);
            }
        });
    };

    const renderLanguagePill = (lang: string) => {
        const isSelected = selectedLanguage === lang;
        return (
            <TouchableOpacity
                key={lang}
                style={[styles.languagePill, isSelected && styles.languagePillSelected]}
                onPress={() => setSelectedLanguage(lang)}
            >
                <Text style={[styles.languageText, isSelected && styles.languageTextSelected]}>
                    {lang}
                </Text>
            </TouchableOpacity>
        );
    };

    const renderVideoCard = ({ item }: { item: VideoItem }) => {
        const thumbnailUrl = `https://img.youtube.com/vi/${item.id}/hqdefault.jpg`;
        const meta = generateMockMetadata(item.id, selectedLanguage, item.publishedAt, item.channelTitle);
        
        return (
            <TouchableOpacity 
                style={[styles.card, isDesktop && { flex: 1, margin: 8, maxWidth: isDesktop ? 400 : '100%' }]} 
                onPress={() => handleVideoPress(item.id)}
                activeOpacity={0.9}
            >
                {/* 16:9 Thumbnail */}
                <View style={[styles.thumbnailContainer, isDesktop && styles.thumbnailContainerDesktop]}>
                    <Image 
                        source={{ uri: thumbnailUrl }} 
                        style={styles.thumbnail}
                        resizeMode="cover" 
                    />
                    <View style={styles.durationBadge}>
                        <Text style={styles.durationText}>{meta.duration}</Text>
                    </View>
                </View>

                {/* Video Info Row below thumbnail */}
                <View style={styles.cardInfoRow}>
                    <View style={[styles.channelAvatar, { backgroundColor: meta.channelColor }]}>
                        <Text style={styles.channelAvatarText}>{meta.channelName.charAt(0)}</Text>
                    </View>
                    <View style={styles.videoTextContent}>
                        <Text style={styles.videoTitle} numberOfLines={2}>
                            {item.title}
                        </Text>
                        <Text style={styles.videoMetadata}>
                            {meta.channelName}
                        </Text>
                        <Text style={styles.videoMetadata}>
                            {meta.views} views • {meta.timeAgo}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.moreIconBtn}>
                        <Ionicons name="ellipsis-vertical" size={18} color="#0F0F0F" style={{ opacity: 0.8 }} />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            
            {/* YouTube App Header Style */}
            <View style={styles.header}>
                <View style={styles.logoRow}>
                    {isDesktop && (
                        <TouchableOpacity 
                            style={{ marginRight: 16 }}
                            onPress={() => setIsSidebarOpen(!isSidebarOpen)}
                        >
                            <Ionicons name="menu" size={26} color="#0F0F0F" />
                        </TouchableOpacity>
                    )}
                    <Ionicons name="logo-youtube" size={30} color="#FF0000" />
                    <Text style={styles.headerTitle}>CyberTube</Text>
                </View>
                <View style={styles.headerRightActions}>
                    <TouchableOpacity style={styles.headerActionBtn}>
                        <Ionicons name="notifications-outline" size={24} color="#0F0F0F" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.headerActionBtn}>
                        <Ionicons name="search-outline" size={24} color="#0F0F0F" />
                    </TouchableOpacity>
                    <View style={styles.profileCircle}>
                        <Text style={styles.profileText}>S</Text>
                    </View>
                </View>
            </View>

            <View style={styles.mainLayout}>
                {isDesktop && isSidebarOpen && <DesktopSidebar />}
                
                <View style={styles.contentArea}>
                    {/* Language/Topics Scroller */}
                    <View style={styles.languageContainer}>
                        <ScrollView 
                            horizontal 
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.languageScroll}
                        >
                            <TouchableOpacity style={[styles.languagePill, styles.languagePillSelected, { marginRight: 8, paddingHorizontal: 16 }]}>
                                <Text style={[styles.languageText, styles.languageTextSelected]}>All</Text>
                            </TouchableOpacity>

                            {LANGUAGES.map(renderLanguagePill)}
                        </ScrollView>
                    </View>

                    {/* Video List / Grid */}
                    {loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#FF0000" />
                            <Text style={styles.loadingText}>Fetching trending videos...</Text>
                        </View>
                    ) : videos.length === 0 ? (
                        <View style={styles.loadingContainer}>
                            <Ionicons name="alert-circle-outline" size={48} color="#606060" />
                            <Text style={styles.loadingText}>No videos found for {selectedLanguage}.</Text>
                        </View>
                    ) : (
                        <FlatList
                            key={isDesktop ? `grid-${numColumns}` : 'list'}
                            data={videos}
                            keyExtractor={(item) => item.id}
                            renderItem={renderVideoCard}
                            numColumns={numColumns}
                            contentContainerStyle={[styles.listContent, isDesktop && styles.gridContent]}
                            showsVerticalScrollIndicator={false}
                            ListFooterComponent={<View style={{ height: 40 }} />}
                        />
                    )}
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f1f1',
    },
    logoRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F0F0F',
        marginLeft: 4,
        letterSpacing: -0.5,
    },
    headerRightActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerActionBtn: {
        marginRight: 16,
    },
    profileCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#1E88E5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileText: {
        color: 'white',
        fontWeight: '500',
        fontSize: 16,
    },
    mainLayout: {
        flex: 1,
        flexDirection: 'row',
    },
    desktopSidebar: {
        width: 240,
        backgroundColor: '#FFFFFF',
        borderRightWidth: 1,
        borderRightColor: '#f1f1f1',
        paddingVertical: 12,
    },
    sidebarItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginHorizontal: 8,
        borderRadius: 10,
    },
    sidebarItemActive: {
        backgroundColor: '#f2f2f2',
    },
    sidebarItemText: {
        fontSize: 14,
        color: '#0F0F0F',
        marginLeft: 20,
    },
    sidebarSectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginRight: 8,
    },
    sidebarDivider: {
        height: 1,
        backgroundColor: '#f1f1f1',
        marginVertical: 12,
        marginHorizontal: 16,
    },
    contentArea: {
        flex: 1,
        backgroundColor: '#f7f7f7', // slightly off-white like YT desktop background
    },
    languageContainer: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 12,
        // no bottom border on desktop typically, but looks nice
    },
    languageScroll: {
        paddingHorizontal: 16,
        gap: 8,
    },
    languagePill: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: '#F2F2F2',
    },
    languagePillSelected: {
        backgroundColor: '#0F0F0F',
    },
    languageText: {
        fontSize: 14,
        color: '#0F0F0F',
        fontWeight: 'normal',
    },
    languageTextSelected: {
        color: '#FFFFFF',
    },
    listContent: {
        paddingBottom: 20,
    },
    gridContent: {
        padding: 16,
    },
    card: {
        backgroundColor: '#FFFFFF',
        marginBottom: 8,
    },
    thumbnailContainer: {
        width: '100%',
        aspectRatio: 16 / 9,
        backgroundColor: '#E0E0E0',
        position: 'relative',
    },
    thumbnailContainerDesktop: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    durationBadge: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.8)',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
    },
    durationText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    cardInfoRow: {
        flexDirection: 'row',
        padding: 12,
        paddingRight: 4,
    },
    channelAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    channelAvatarText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    videoTextContent: {
        flex: 1,
        justifyContent: 'center',
    },
    videoTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#0F0F0F',
        marginBottom: 4,
        lineHeight: 20,
    },
    videoMetadata: {
        fontSize: 12,
        color: '#606060',
        marginTop: 2,
    },
    moreIconBtn: {
        padding: 8,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 60,
    },
    loadingText: {
        marginTop: 12,
        color: '#606060',
        fontSize: 14,
        fontWeight: '500',
    }
});
