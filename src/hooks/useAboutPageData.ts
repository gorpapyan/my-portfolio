import { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { getAboutLanguages, type AboutLanguage } from '@/lib/db/getAbout';
import { getSiteAsset } from '@/lib/db/getSiteAsset';

export function useAboutPageData(enabled: boolean) {
  const { language } = useLanguage();
  const [languageData, setLanguageData] = useState<{
    locale: typeof language;
    values: AboutLanguage[];
  }>();
  const [portraitUrl, setPortraitUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void getAboutLanguages(language)
      .then(values => { if (active) setLanguageData({ locale: language, values }); })
      .catch(() => { if (active) setLanguageData({ locale: language, values: [] }); });
    return () => { active = false; };
  }, [enabled, language]);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void getSiteAsset('about_portrait')
      .then(asset => { if (active) setPortraitUrl(asset?.url ?? null); })
      .catch(() => { if (active) setPortraitUrl(null); });
    return () => { active = false; };
  }, [enabled]);

  return {
    languages: enabled && languageData?.locale === language ? languageData.values : [],
    portraitUrl: enabled ? portraitUrl : null,
  };
}
