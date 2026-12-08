import React, { useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, TextInput, View, Pressable } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import { ref, push } from 'firebase/database';

import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { getCurrentCoordinates } from '@/lib/get-coordinates';

const TambahEventScreen = () => {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [accuration, setAccuration] = useState('');
    const [loading, setLoading] = useState(false);

    const handleGetLocation = async () => {
        setLoading(true);
        const result = await getCurrentCoordinates();
        setLoading(false);
        if (result) {
            setLocation(result.coords);
            setAccuration(result.accuracy);
        }
    };

    const handleSave = () => {
        if (!user) {
            Alert.alert('Belum Masuk', 'Silakan masuk terlebih dahulu untuk menambah event.');
            return;
        }
        if (!name.trim()) {
            Alert.alert('Data belum lengkap', 'Nama event wajib diisi.');
            return;
        }
        push(ref(db, 'points/'), {
            name: name.trim(),
            description,
            coordinates: location,
            accuration: accuration,
            createdBy: user.uid,
        })
            .then(() => {
                Alert.alert('Berhasil', 'Event berhasil ditambahkan.');
                setName('');
                setDescription('');
                setLocation('');
                setAccuration('');
            })
            .catch((e) => {
                console.error('Error adding event: ', e);
                Alert.alert('Error', 'Gagal menyimpan data.');
            });
    };

    if (!user) {
        return (
            <SafeAreaProvider style={styles.page}>
                <SafeAreaView style={styles.centered}>
                    <Stack.Screen options={{ title: 'Tambah Event' }} />
                    <Text style={styles.infoText}>Masuk sebagai kontributor untuk menambah event.</Text>
                    <Pressable style={styles.loginButton} onPress={() => router.push('/login')}>
                        <Text style={styles.loginButtonText}>Masuk / Daftar</Text>
                    </Pressable>
                </SafeAreaView>
            </SafeAreaProvider>
        );
    }

    return (
        <SafeAreaProvider style={styles.page}>
            <SafeAreaView style={{ flex: 1 }}>
                <Stack.Screen options={{ title: 'Tambah Event' }} />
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
                        <Button title="Simpan" onPress={handleSave} />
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
    centered: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        gap: 16,
    },
    infoText: {
        textAlign: 'center',
        fontSize: 16,
    },
    loginButton: {
        backgroundColor: '#0275d8',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    loginButtonText: {
        color: '#fff',
        fontWeight: '700',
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

export default TambahEventScreen;
