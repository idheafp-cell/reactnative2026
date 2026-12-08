import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, SectionList, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { ref, onValue, remove } from 'firebase/database';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { db } from '@/lib/firebase';
import { canEditEvent, useAuth, type EventItem } from '@/lib/auth-context';

export default function DaftarScreen() {
    const { user, role } = useAuth();
    const [sections, setSections] = useState<{ title: string; data: EventItem[] }[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        const unsubscribe = onValue(ref(db, 'points/'), (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const pointsArray: EventItem[] = Object.keys(data).map((key) => ({
                    id: key,
                    ...data[key],
                }));
                setSections([{ title: 'Daftar Event', data: pointsArray }]);
            } else {
                setSections([]);
            }
            setLoading(false);
        }, (error) => {
            console.error(error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const onRefresh = useCallback(() => {
        // Data sudah realtime dari Firebase, refresh ini hanya untuk UX.
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    }, []);

    if (loading) {
        return (
            <ThemedView style={styles.container}>
                <ActivityIndicator size="large" />
            </ThemedView>
        );
    }

    const handleDelete = (item: EventItem) => {
        Alert.alert(
            'Hapus Event',
            'Apakah Anda yakin ingin menghapus event ini?',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: () => {
                        remove(ref(db, `points/${item.id}`)).catch((e) => {
                            console.error(e);
                            Alert.alert('Gagal', 'Anda tidak punya izin untuk menghapus event ini.');
                        });
                    },
                },
            ]
        );
    };

    const handleEdit = (item: EventItem) => {
        router.push({
            pathname: '/formeditlocation',
            params: {
                id: item.id,
                name: item.name ?? '',
                description: item.description ?? '',
                coordinates: item.coordinates ?? '',
                accuration: item.accuration ?? '',
                createdBy: item.createdBy ?? '',
            },
        });
    };

    return (
        <View style={styles.container}>
            {sections.length > 0 ? (
                <SectionList
                    sections={sections}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => {
                        const editable = canEditEvent(item, user, role);
                        return (
                            <View style={styles.viewItem}>
                                <View style={styles.item}>
                                    <ThemedText style={styles.itemName}>{item.name}</ThemedText>
                                    <ThemedText style={styles.itemData}>{item.description}</ThemedText>
                                    <ThemedText style={styles.itemData}>{item.coordinates}</ThemedText>
                                </View>
                                {editable && (
                                    <View style={styles.viewButton}>
                                        <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteButton}>
                                            <FontAwesome6 name="trash" size={24} iconStyle="solid" color="#f00" />
                                        </TouchableOpacity>
                                        <TouchableOpacity onPress={() => handleEdit(item)} style={styles.deleteButton}>
                                            <FontAwesome6 name="pencil" size={24} iconStyle="solid" color="#ffa500ff" />
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        );
                    }}
                    renderSectionHeader={({ section: { title } }) => (
                        <ThemedText style={styles.header}>{title}</ThemedText>
                    )}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                />
            ) : (
                <ThemedView style={styles.container}>
                    <ThemedText>Belum ada event yang tersimpan.</ThemedText>
                </ThemedView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: 30,
        paddingTop: 22,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff7ecff',
    },
    item: {
        backgroundColor: 'rgb(107, 165, 252)',
        padding: 10,
        marginVertical: 5,
        marginHorizontal: 50,
        borderRadius: 8,
    },
    itemName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000ff',
    },
    itemData: {
        fontSize: 14,
        color: '#000000ff',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        backgroundColor: '#676767ff',
        color: '#ffffffff',
        padding: 16,
    },
    deleteButton: {
        padding: 5,
        marginRight: 16,
    },
    viewItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    viewButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});
