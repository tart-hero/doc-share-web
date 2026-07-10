import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ActivityIndicator
} from 'react-native';
import { login } from '../services/api';

export default function LoginScreen({ userSession, onLoginSuccess, onLogout, onNavigate }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        setError('');
        if (!username.trim() || !password.trim()) {
            setError('Vui lòng nhập tên đăng nhập và mật khẩu.');
            return;
        }

        setLoading(true);
        try {
            const data = await login(username.trim(), password);
            onLoginSuccess(data.user);
            onNavigate('Main');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (userSession) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.eyebrow}>Tài khoản</Text>
                    <Text style={styles.headerTitle}>Hồ sơ cá nhân</Text>
                </View>

                <View style={styles.profileCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {userSession.fullName.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                    <Text style={styles.profileName}>{userSession.fullName}</Text>
                    <Text style={styles.profileRole}>Vai trò: {userSession.role.toUpperCase()}</Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Tên đăng nhập: </Text>
                        <Text style={styles.infoValue}>{userSession.username}</Text>
                    </View>
                    {userSession.email ? (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Email: </Text>
                            <Text style={styles.infoValue}>{userSession.email}</Text>
                        </View>
                    ) : null}

                    <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
                        <Text style={styles.logoutBtnText}>Đăng xuất tài khoản</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.eyebrow}>Đăng nhập</Text>
                <Text style={styles.headerTitle}>Chào mừng trở lại</Text>
            </View>

            <View style={styles.formContainer}>
                {error ? (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : null}

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Tên đăng nhập</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Nhập tên đăng nhập..."
                        placeholderTextColor="#67568c"
                        autoCapitalize="none"
                        value={username}
                        onChangeText={setUsername}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Mật khẩu</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Nhập mật khẩu..."
                        placeholderTextColor="#67568c"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />
                </View>

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color="#1f1235" />
                    ) : (
                        <Text style={styles.buttonText}>Đăng nhập</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fffcf9',
        padding: 20,
    },
    header: {
        marginBottom: 30,
        marginTop: 10,
    },
    eyebrow: {
        color: '#ff6e6c',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        fontSize: 12,
        letterSpacing: 1,
        marginBottom: 4,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1f1235',
    },
    formContainer: {
        backgroundColor: '#ffffff',
        borderWidth: 1.5,
        borderColor: '#e4d9f7',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#1f1235',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 3,
    },
    inputGroup: {
        marginBottom: 18,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1f1235',
        marginBottom: 8,
    },
    input: {
        height: 50,
        borderWidth: 1.5,
        borderColor: '#e4d9f7',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 15,
        color: '#1f1235',
        backgroundColor: '#fffcf9',
    },
    button: {
        backgroundColor: '#ff6e6c',
        height: 50,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
    },
    buttonText: {
        color: '#1f1235',
        fontWeight: 'bold',
        fontSize: 16,
    },
    errorBox: {
        backgroundColor: '#ffeaea',
        borderWidth: 1,
        borderColor: '#ffc5c5',
        borderRadius: 12,
        padding: 14,
        marginBottom: 18,
    },
    errorText: {
        color: '#a22b2b',
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    profileCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1.5,
        borderColor: '#e4d9f7',
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff4ee',
        borderWidth: 2,
        borderColor: '#ff6e6c',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    avatarText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#ff6e6c',
    },
    profileName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1f1235',
        marginBottom: 4,
    },
    profileRole: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#ff6e6c',
        marginBottom: 24,
    },
    infoRow: {
        flexDirection: 'row',
        width: '100%',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: '#f1e9ff',
    },
    infoLabel: {
        flex: 1,
        fontSize: 14,
        color: '#67568c',
        fontWeight: '500',
    },
    infoValue: {
        fontSize: 14,
        color: '#1f1235',
        fontWeight: 'bold',
    },
    logoutBtn: {
        marginTop: 32,
        width: '100%',
        height: 50,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#cf2e2e',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoutBtnText: {
        color: '#cf2e2e',
        fontWeight: 'bold',
        fontSize: 15,
    }
});
