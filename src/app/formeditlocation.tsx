import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ref, update } from 'firebase/database';

import { db } from '@/lib/firebase';
import { canEditEvent, useAuth } from '@/lib/auth-context';
import { getCurrentCoordinates } from '@/lib/get-coordinates';

const EditEventScreen = () => {
    const router = useRouter();
    const { user, role, loading: authLoading } = useAuth();
    const params = useLocalSearchParams<{
        id: string;
        name: string;
        description: string;
        coordinates: string;
        accuration: string;
        createdBy: string;
    }>();

    const [name, setName] = useState(params.name ?? '');
    const [description, setDescription] = useState(params.description ?? '');
    const [location, setLocation] = useState(params.coordinates ?? '');
    const [accuration, setAccuration] = useState(params.accuration ?? '');
    const [loading, setLoading] = useState(false);

    const allowed = !authLoading && canEditEvent({ createdBy: params.createdBy }, user, role);

    // Cegah akses ke form edit jika bukan pemilik event dan bukan admin.
    useEffect(() => {
        if (!authLoading && !allowed) {
            Alert.alert('Tidak Diizinkan', 'Anda hanya bisa mengedit event yang Anda tambahkan.');
            router.back();
        }
    }, [authLoading, allowed, router]);

    const handleGetLocation = async () => {
        setLoading(true);
        const result = await getCurrentCoordinates();
        setLoading(false);
        if (result) {
            setLocation(result.coords);
            setAccuration(result.accuracy);
        }
    };

    const handleUpdate = () => {
        if (!params.id) {
            Alert.alert('Error', 'ID event tidak ditemukan.');
            return;
        }
        update(ref(db, `points/${params.id}`), {
            name,
            description,
            coordinates: location,
            accuration,
        })
            .then(() => {
                Alert.alert('Berhasil', 'Event berhasil diperbarui.', [
                    { text: 'OK', onPress: () => router.back() },
                ]);
            })
            .catch((e) => {
                console.error('Error updating event: ', e);
                Alert.alert('Error', 'Gagal memperbarui data. Anda mungkin tidak punya izin.');
            });
    };

    if (!allowed) {
        return <View style={styles.page} />;
    }

    return (
        <SafeAreaProvider style={styles.page}>
            <SafeAreaView style={{ flex: 1 }}>
                <Stack.Screen options={{ title: 'Edit Event' }} />
                <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                    <Text style={styles.inputTitle}>Nama</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Isikan nama event"
                        value={name}
                        onChangeText={setName}
                    />
                    <Text style={styles.inputTitle}>Deskripsi</Text>
                    <TextInput
                        multiline
                        numberOfLines={4}
                        style={styles.textInput}
                        placeholder="Isikan deskripsi event"
                        value={description}
                        onChangeText={setDescription}
                    />
                    <Text style={styles.inputTitle}>Koordinat</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Isikan koordinat (contoh: -7.797068,110.370529)"
                        value={location}
                        onChangeText={setLocation}
                    />
                    <Text style={styles.inputTitle}>Akurasi</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Isikan akurasi (contoh: 5 m)"
                        value={accuration}
                        onChangeText={setAccuration}
                    />
                    <View style={styles.button}>
                        {loading ? (
                            <ActivityIndicator size="small" color="#007AFF" style={styles.loader} />
                        ) : (
                            <Button title="Ambil Lokasi Saat Ini" onPress={handleGetLocation} />
                        )}
                    </View>
                    <View style={styles.button}>
                        <Button title="Simpan" onPress={handleUpdate} />
                    </View>
                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    page: {
        flex: 1,
        backgroundColor: 'white',
    },
    scrollContent: {
        paddingBottom: 24,
    },
    input: {
        height: 40,
        margin: 12,
        borderWidth: 1,
        padding: 10,
        borderRadius: 5,
    },
    textInput: {
        padding: 10,
        borderWidth: 1,
        margin: 12,
        borderRadius: 5,
        height: 100,
        textAlignVertical: 'top',
    },
    inputTitle: {
        marginLeft: 12,
        marginTop: 12,
        fontSize: 16,
        fontWeight: '600',
    },
    button: {
        margin: 12,
    },
    loader: {
        paddingVertical: 8,
    },
});

export default EditEventScreen;
