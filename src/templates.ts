export interface TemplateRule {
	readonly pattern: RegExp;
	readonly replace: string | ((...args: string[]) => string);
}

/**
 * Dynamic UI patterns adapted for natural Turkish grammar
 * (no plural suffix after numbers, Turkish word order).
 */
export const TEMPLATE_RULES: TemplateRule[] = [
	{ pattern: /^(\d+)\s+sessions?$/i, replace: "$1 oturum" },
	{ pattern: /^(\d+)\s+chats?$/i, replace: "$1 sohbet" },
	{ pattern: /^(\d+)\s+messages?$/i, replace: "$1 mesaj" },
	{ pattern: /^(\d+)\s+cards?$/i, replace: "$1 kart" },
	{ pattern: /^(\d+)\s+notes?$/i, replace: "$1 not" },
	{ pattern: /^(\d+)\s+files?$/i, replace: "$1 dosya" },
	{ pattern: /^(\d+)\s+folders?$/i, replace: "$1 klasör" },
	{ pattern: /^(\d+)\s+plugins?$/i, replace: "$1 eklenti" },
	{ pattern: /^(\d+)\s+models?$/i, replace: "$1 model" },
	{ pattern: /^(\d+)\s+providers?$/i, replace: "$1 sağlayıcı" },
	{ pattern: /^(\d+)\s+concepts?$/i, replace: "$1 kavram" },
	{ pattern: /^(\d+)\s+topics?$/i, replace: "$1 konu" },
	{ pattern: /^(\d+)\s+questions?$/i, replace: "$1 soru" },
	{ pattern: /^(\d+)\s+items?$/i, replace: "$1 öğe" },
	{ pattern: /^(\d+)\s+results?$/i, replace: "$1 sonuç" },
	{ pattern: /^(\d+)\s+seconds?\s+ago$/i, replace: "$1 saniye önce" },
	{ pattern: /^(\d+)\s+minutes?\s+ago$/i, replace: "$1 dakika önce" },
	{ pattern: /^(\d+)\s+hours?\s+ago$/i, replace: "$1 saat önce" },
	{ pattern: /^(\d+)\s+days?\s+ago$/i, replace: "$1 gün önce" },
	{ pattern: /^(\d+)\s+weeks?\s+ago$/i, replace: "$1 hafta önce" },
	{ pattern: /^(\d+)\s+months?\s+ago$/i, replace: "$1 ay önce" },
	{ pattern: /^Updated\s+(\d+)\s*s\s+ago$/i, replace: "$1 sn önce güncellendi" },
	{ pattern: /^Updated\s+(\d+)\s*m\s+ago$/i, replace: "$1 dk önce güncellendi" },
	{ pattern: /^Updated\s+(\d+)\s*h\s+ago$/i, replace: "$1 sa önce güncellendi" },
	{ pattern: /^Updated\s+(\d+)\s*d\s+ago$/i, replace: "$1 gün önce güncellendi" },
	{ pattern: /^Version\s+([0-9][^\s]*)$/i, replace: "Sürüm $1" },
	{ pattern: /^v([0-9]+\.[0-9]+\.[0-9]+[^\s]*)$/, replace: "v$1" },
	{ pattern: /^Step\s+(\d+)\s+of\s+(\d+)$/i, replace: "Adım $1 / $2" },
	{ pattern: /^Question\s+(\d+)\s+of\s+(\d+)$/i, replace: "Soru $1 / $2" },
	{ pattern: /^Page\s+(\d+)\s+of\s+(\d+)$/i, replace: "Sayfa $1 / $2" },
	{ pattern: /^(\d+)\s+of\s+(\d+)$/i, replace: "$1 / $2" },
	{ pattern: /^Search\s+(.+)\.\.\.$/i, replace: "$1 içinde ara..." },
	{ pattern: /^Delete\s+"(.+)"\??$/i, replace: "\"$1\" silinsin mi?" },
	{ pattern: /^Rename\s+"(.+)"$/i, replace: "\"$1\" yeniden adlandır" },
	{ pattern: /^(\d+)\s+due$/i, replace: "$1 tekrar bekliyor" },
	{ pattern: /^(\d+)\s+new$/i, replace: "$1 yeni" },
	{ pattern: /^(\d+)\s+mastered$/i, replace: "$1 öğrenildi" },
	{ pattern: /^·\s*dark\s*·\s*sets every color below$/i, replace: "· koyu · aşağıdaki tüm renkleri belirler" },
	{ pattern: /^·\s*light\s*·\s*sets every color below$/i, replace: "· açık · aşağıdaki tüm renkleri belirler" },
];
