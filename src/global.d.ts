// src/global.d.ts
interface TelegramBottomButton {
	text: string;
	isVisible: boolean;
	isActive: boolean;
	setParams: (params: {
		text?: string;
		is_visible?: boolean;
		is_active?: boolean;
		color?: string;
		text_color?: string;
	}) => void;
	onClick: (cb: () => void) => void;
	offClick: (cb: () => void) => void;
	show: () => void;
	hide: () => void;
	showProgress: (leaveActive?: boolean) => void;
	hideProgress: () => void;
}

interface Window {
	Telegram?: {
		WebApp: {
			initData: string;
			initDataUnsafe: any;
			platform: string;
			version: string;
			colorScheme: 'light' | 'dark';
			themeParams: Record<string, string>;
			isVersionAtLeast: (version: string) => boolean;
			ready: () => void;
			onEvent: (event: string, callback: () => void) => void;
			offEvent: (event: string, callback: () => void) => void;
			sendData: (data: string) => void;
			openLink: (url: string, options?: { try_instant_view?: boolean }) => void;
			openTelegramLink: (url: string) => void;
			expand: () => void;
			close: () => void;
			enableClosingConfirmation: () => void;
			disableClosingConfirmation: () => void;
			disableVerticalSwipes?: () => void;
			enableVerticalSwipes?: () => void;
			setHeaderColor: (color: string) => void;
			setBackgroundColor: (color: string) => void;
			setBottomBarColor?: (color: string) => void;
			BackButton: {
				isVisible: boolean;
				show: () => void;
				hide: () => void;
				onClick: (cb: () => void) => void;
				offClick: (cb: () => void) => void;
			};
			MainButton: TelegramBottomButton;
			CloudStorage?: {
				setItem: (key: string, value: string, cb?: (err: string | null, ok?: boolean) => void) => void;
				getItem: (key: string, cb: (err: string | null, value?: string) => void) => void;
			};
			HapticFeedback?: {
				impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
				notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
				selectionChanged: () => void;
			};
		};
	};
}
