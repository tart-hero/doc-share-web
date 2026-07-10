import React, { useState } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    StatusBar,
    Platform
} from 'react-native';

// Import screens
import MainScreen from './screens/MainScreen';
import DetailScreen from './screens/DetailScreen';
import LoginScreen from './screens/LoginScreen';
import ContactScreen from './screens/ContactScreen';

export default function App() {
    // Session state
    const [userSession, setUserSession] = useState(null);

    // Navigation states: 'Main' | 'Detail' | 'Login' | 'Contact'
    const [currentScreen, setCurrentScreen] = useState('Main');
    const [routeParams, setRouteParams] = useState(null);

    // Helper to navigate
    const navigate = (screenName, params = null) => {
        setCurrentScreen(screenName);
        setRouteParams(params);
    };

    const handleLoginSuccess = (userData) => {
        setUserSession(userData);
    };

    const handleLogout = () => {
        setUserSession(null);
    };

    // Render active screen
    const renderScreen = () => {
        switch (currentScreen) {
            case 'Main':
                return (
                    <MainScreen
                        onNavigate={navigate}
                    />
                );
            case 'Detail':
                return (
                    <DetailScreen
                        routeParams={routeParams}
                        userSession={userSession}
                        onNavigate={navigate}
                    />
                );
            case 'Login':
                return (
                    <LoginScreen
                        userSession={userSession}
                        onLoginSuccess={handleLoginSuccess}
                        onLogout={handleLogout}
                        onNavigate={navigate}
                    />
                );
            case 'Contact':
                return (
                    <ContactScreen
                        userSession={userSession}
                    />
                );
            default:
                return (
                    <MainScreen
                        onNavigate={navigate}
                    />
                );
        }
    };

    // Active tab definition (since Detail screen belongs logically under the Main tab)
    const getActiveTab = () => {
        if (currentScreen === 'Detail') return 'Main';
        return currentScreen;
    };

    const activeTab = getActiveTab();

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#fffcf9" />
            
            {/* Main content body */}
            <View style={styles.contentContainer}>
                {renderScreen()}
            </View>

            {/* Persistent Bottom Tab Bar */}
            <View style={styles.tabBar}>
                {/* Tab 1: Documents/Home */}
                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => navigate('Main')}
                >
                    <Text style={[
                        styles.tabIcon,
                        activeTab === 'Main' ? styles.tabIconActive : styles.tabIconInactive
                    ]}>
                        📚
                    </Text>
                    <Text style={[
                        styles.tabLabel,
                        activeTab === 'Main' ? styles.tabLabelActive : styles.tabLabelInactive
                    ]}>
                        Tài liệu
                    </Text>
                </TouchableOpacity>

                {/* Tab 2: Info/Contact */}
                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => navigate('Contact')}
                >
                    <Text style={[
                        styles.tabIcon,
                        activeTab === 'Contact' ? styles.tabIconActive : styles.tabIconInactive
                    ]}>
                        📞
                    </Text>
                    <Text style={[
                        styles.tabLabel,
                        activeTab === 'Contact' ? styles.tabLabelActive : styles.tabLabelInactive
                    ]}>
                        Liên hệ
                    </Text>
                </TouchableOpacity>

                {/* Tab 3: Account/Login */}
                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => navigate('Login')}
                >
                    <Text style={[
                        styles.tabIcon,
                        activeTab === 'Login' ? styles.tabIconActive : styles.tabIconInactive
                    ]}>
                        👤
                    </Text>
                    <Text style={[
                        styles.tabLabel,
                        activeTab === 'Login' ? styles.tabLabelActive : styles.tabLabelInactive
                    ]}>
                        {userSession ? 'Tài khoản' : 'Đăng nhập'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fffcf9',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    contentContainer: {
        flex: 1,
    },
    tabBar: {
        flexDirection: 'row',
        height: 64,
        borderTopWidth: 2,
        borderColor: '#e4d9f7',
        backgroundColor: '#ffffff',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingBottom: Platform.OS === 'ios' ? 8 : 0,
    },
    tabItem: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        height: '100%',
    },
    tabIcon: {
        fontSize: 20,
        marginBottom: 2,
    },
    tabIconActive: {
        opacity: 1,
    },
    tabIconInactive: {
        opacity: 0.4,
    },
    tabLabel: {
        fontSize: 11,
        fontWeight: 'bold',
    },
    tabLabelActive: {
        color: '#ff6e6c',
    },
    tabLabelInactive: {
        color: '#67568c',
        opacity: 0.6,
    }
});
