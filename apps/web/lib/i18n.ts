// Supported language codes: Nepali (default) and English
export type Language = "ne" | "en";

// All UI text lives in this single file so Nepali and English copy is easy to review and edit.
export const translations = {
  ne: {
    brand: {
      name: "खेतदृष्टि",
      latinName: "KhetDrishti",
      logoAlt: "खेतदृष्टि लोगो — आँखाभित्र हरियो बिरुवा र पहाडी खेत",
    },
    nav: {
      howItWorks: "कसरी काम गर्छ",
      features: "सुविधाहरू",
      crops: "बालीहरू",
      faq: "प्रश्नोत्तर",
      login: "लगइन",
      register: "दर्ता",
      openMenu: "मेनु खोल्नुहोस्",
      closeMenu: "मेनु बन्द गर्नुहोस्",
      languageLabel: "भाषा छान्नुहोस्",
    },
    hero: {
      // Exact Nepali copy required for hero
      headline: "तपाईंको बालीको रोग, फोटोले चिन्छ।",
      subtext:
        "बालीको पातको फोटो वा लक्षण दिनुहोस्। रोगको पहिचान, उपचार र मलखादको मात्रा नेपालीमा पाउनुहोस्।",
      primaryBtn: "फोटो खिचेर जाँच गर्नुहोस्",
      secondaryBtn: "लक्षणबाट जाँच गर्नुहोस्",
      // Illustrative sample preview card (not real data)
      sampleBadge: "नमुना हेर्नुहोस्",
      sampleCaption: "नमुना नतिजा मात्र",
      sampleCropLabel: "बाली",
      sampleCropValue: "आलु",
      sampleDiseaseLabel: "देखिएको रोग",
      sampleDiseaseValue: "डढुवा (नमुना)",
      sampleConfidenceLabel: "मिल्दोजुल्दो स्तर",
      sampleConfidenceValue: "उच्च (नमुना)",
      sampleTreatmentLabel: "उपचार",
      sampleTreatmentValue: "रोग लागेको पात टिपेर हटाउनुहोस् र सुरक्षित छर्कने सल्लाह पालना गर्नुहोस्।",
      sampleFertilizerLabel: "मलखाद",
      sampleFertilizerValue: "तपाईंको जग्गाको रोपनी र आना अनुसार मात्रा देखाइन्छ।",
    },
    howItWorks: {
      title: "कसरी काम गर्छ?",
      subtitle: "बालीको समस्या थाहा पाउन तीन सजिला पाइला।",
      steps: [
        {
          number: "०१",
          title: "फोटो खिच्नुहोस् वा लक्षण लेख्नुहोस्",
          description:
            "रोग लागेको पातको सफा फोटो पठाउनुहोस्। फोटो खिच्न नमिल्ने भए पातमा देखिएको लक्षण लेख्नुहोस्।",
        },
        {
          number: "०२",
          title: "रोगको पहिचान",
          description:
            "तपाईंले पठाएको फोटो वा लक्षण हेरेर बालीमा कुन रोग लागेको हुन सक्छ भनी देखाइन्छ।",
        },
        {
          number: "०३",
          title: "उपचार र मलखादको हिसाब",
          description:
            "रोग जोगाउने तरिका र रोपनी वा आना अनुसार कति मल राख्ने भन्ने सल्लाह नेपालीमै पाइन्छ।",
        },
      ],
    },
    features: {
      title: "के-के सुविधा छन्?",
      subtitle: "खेतबारीमै फोनबाट सजिलै चलाउन मिल्ने गरी तयार पारिँदैछ।",
      comingSoon: "छिट्टै आउँदैछ",
      items: [
        {
          title: "फोटोबाट रोग जाँच",
          description:
            "मोबाइल क्यामेराले पातको फोटो खिचेर रोगको प्रारम्भिक जानकारी पाउन सकिन्छ।",
          comingSoon: false,
        },
        {
          title: "नेपाली, रोमन नेपाली र अङ्ग्रेजीमा लक्षण जाँच",
          description:
            "फोटो नभएको बेला आफ्नै भाषामा (नेपाली, Roman Nepali वा English) लक्षण लेखेर जाँच गर्न मिल्छ।",
          comingSoon: false,
        },
        {
          title: "सरल उपचार सल्लाह",
          description:
            "रोग अरू बोटमा नसरोस् भनेर के गर्ने र कस्तो सावधानी अपनाउने भन्ने स्पष्ट सल्लाह दिइन्छ।",
          comingSoon: false,
        },
        {
          title: "रोपनी र आना अनुसार मलखाद हिसाब",
          description:
            "आफ्नो बारी कति रोपनी वा आना छ भनेर राख्दा त्यही अनुसार मलखादको अनुमानित मात्रा निस्कन्छ।",
          comingSoon: false,
        },
        {
          title: "प्रणाली अनिश्चित हुँदा कृषि विज्ञको मद्दत",
          description:
            "फोटो स्पष्ट नभएर प्रणालीले यकिन गर्न नसकेमा उक्त विवरण कृषि विज्ञकहाँ पठाइन्छ।",
          comingSoon: false,
        },
        {
          title: "नेपाली आवाज (अडियो) बाट सुन्ने सुविधा",
          description:
            "सल्लाह पढ्न झन्झट लाग्दा नेपाली आवाजमै सुन्न सकिने सुविधा।",
          comingSoon: true,
        },
      ],
    },
    crops: {
      title: "अहिले समेटिने मुख्य बालीहरू",
      subtitle: "सुरुवातमा नेपालमा धेरै लगाइने यी तीन बालीमा काम भइरहेको छ।",
      items: [
        {
          id: "potato" as const,
          name: "आलु",
          englishName: "Potato",
          description:
            "पातमा काला थोप्ला, डढुवा र बोट ओइलाउने समस्याको पहिचान र मलखादको सल्लाह।",
        },
        {
          id: "tomato" as const,
          name: "गोलभेडा",
          englishName: "Tomato",
          description:
            "पात पहेँलो हुने, दाग बस्ने र पात खुम्चिने रोगहरूको जाँच।",
        },
        {
          id: "maize" as const,
          name: "मकै",
          englishName: "Maize",
          description:
            "मकैको पातमा देखिने धब्बा, सिन्दुरे र बोट कमजोर हुने लक्षणको पहिचान।",
        },
      ],
    },
    expertHelp: {
      title: "प्रणालीले रोग ठम्याउन नसके के हुन्छ?",
      description:
        "कहिलेकाहीँ फोटो धमिलो आउँछ वा एउटै बोटमा फरक लक्षण देखिन्छ। त्यस्तो बेला प्रणालीले अन्दाजमा जवाफ दिँदैन — त्यो फोटो र विवरण सिधै कृषि विज्ञकहाँ समीक्षाको लागि पठाइन्छ।",
      pointOne: "अनिश्चित केस कृषि विज्ञकहाँ जान्छ",
      pointTwo: "किसानले बुझ्ने सरल नेपालीमा जवाफ पठाइन्छ",
    },
    faq: {
      title: "सोधिरहने प्रश्नहरू",
      subtitle: "खेतदृष्टिबारे सामान्य जानकारी।",
      items: [
        {
          question: "के यो साधारण मोबाइल फोनमा चल्छ?",
          answer:
            "चल्छ। फोनको सानो स्क्रिनमा पनि ठूला बटन र सफा अक्षर सजिलै देखिने गरी बनाइएको छ।",
        },
        {
          question: "फोटो खिच्न नमिले लक्षण मात्र लेखेर जाँच गर्न मिल्छ?",
          answer:
            "मिल्छ। पातमा देखिएको समस्या नेपाली, रोमन नेपाली वा अङ्ग्रेजीमा लेखेर वा छानेर जाँच गर्न सकिन्छ।",
        },
        {
          question: "मलखादको हिसाब कसरी गरिन्छ?",
          answer:
            "तपाईंले आफ्नो बारीको क्षेत्रफल रोपनी वा आनामा राखेपछि बाली अनुसार कति मल चाहिन्छ भन्ने अनुमान देखाइन्छ।",
        },
        {
          question: "के यही सल्लाह हेरेर सिधै विषादी छर्किनु ठीक हुन्छ?",
          answer:
            "हुँदैन। यो प्रणाली सहयोगी जानकारीको लागि मात्र हो। विषादी वा मल हाल्नु अघि नजिकको कृषि ज्ञान केन्द्र वा कृषि प्राविधिकसँग सल्लाह लिनुपर्छ।",
        },
      ],
    },
    disclaimer: {
      label: "जरुरी सूचना",
      // Exact Nepali disclaimer copy required
      text: "यो प्रणालीको सुझाव सहयोगी जानकारी हो। विषादी वा मल प्रयोग गर्नु अघि नजिकको कृषि ज्ञान केन्द्र वा कृषि प्राविधिकसँग सल्लाह लिनुहोस्।",
    },
    footer: {
      description:
        "नेपाली किसानका लागि सरल भाषामा बालीको रोग पहिचान, उपचार र मलखादको सल्लाह।",
      linksTitle: "मेनु",
      home: "गृहपृष्ठ",
      login: "लगइन",
      register: "दर्ता",
      copyright: "© 2026 खेतदृष्टि (KhetDrishti)। सर्वाधिकार सुरक्षित।",
    },
    placeholders: {
      backHome: "गृहपृष्ठमा फर्कनुहोस्",
      comingSoonBadge: "छिट्टै आउँदैछ",
      scan: {
        title: "फोटो र लक्षण जाँच",
        message: "फोटोबाट रोग जाँच गर्ने सुविधा छिट्टै आउँदैछ।",
        detail:
          "यो अहिले नमुना पृष्ठ मात्र हो। पूरा काम सकिएपछि यहाँबाट पातको फोटो पठाएर जाँच गर्न सकिनेछ।",
      },
      login: {
        title: "लगइन",
        message: "लगइन सुविधा छिट्टै आउँदैछ।",
        detail:
          "अहिले लगइन फारम राखिएको छैन। अर्को चरणमा किसान, कृषि विज्ञ र एडमिनका लागि यहीँबाट लगइन चल्नेछ।",
      },
      register: {
        title: "नयाँ दर्ता",
        message: "खाता दर्ता गर्ने सुविधा छिट्टै आउँदैछ।",
        detail:
          "अहिले दर्ता फारम राखिएको छैन। छिट्टै नै यहाँबाट नयाँ खाता खोल्न सकिनेछ।",
      },
    },
    registerForm: {
      title: "किसान दर्ता फारम",
      subtitle:
        "खेतदृष्टि प्रयोग गर्न आफ्नो आधारभूत विवरण भर्नुहोस्। तारा (*) लागेका कोठा अनिवार्य छन्।",
      optionalTag: "(ऐच्छिक)",
      fullNameLabel: "पूरा नाम",
      fullNamePlaceholder: "जस्तै: रामबहादुर तामाङ",
      phoneLabel: "मोबाइल नम्बर",
      phonePlaceholder: "98XXXXXXXX",
      phoneHint: "९८ वा ९७ बाट सुरु हुने १० अङ्कको नम्बर लेख्नुहोस्।",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "कम्तीमा ८ अक्षर वा अङ्क",
      showPassword: "पासवर्ड देखाउनुहोस्",
      hidePassword: "पासवर्ड लुकाउनुहोस्",
      confirmPasswordLabel: "पासवर्ड पुन: लेख्नुहोस्",
      confirmPasswordPlaceholder: "माथिको पासवर्ड फेरि लेख्नुहोस्",
      provinceLabel: "प्रदेश",
      provincePlaceholder: "प्रदेश छान्नुहोस्",
      districtLabel: "जिल्ला",
      districtPlaceholder: "जिल्ला छान्नुहोस्",
      districtDisabledHint: "पहिले प्रदेश छान्नुहोस्",
      palikaLabel: "पालिका / गाउँपालिका",
      palikaPlaceholder: "जस्तै: बनेपा नगरपालिका",
      cropsLabel: "मुख्य बालीहरू",
      cropsHint: "कम्तीमा एउटा बाली छान्नुहोस्।",
      cropOptions: {
        potato: "आलु",
        tomato: "गोलभेडा",
        maize: "मकै",
        other: "अन्य",
      },
      landAreaLabel: "जग्गाको क्षेत्रफल",
      landAreaPlaceholder: "जस्तै: 4",
      landUnitLabel: "एकाइ",
      landUnitPlaceholder: "एकाइ छान्नुहोस्",
      landUnits: {
        Ropani: "रोपनी (Ropani)",
        Aana: "आना (Aana)",
        Kattha: "कट्ठा (Kattha)",
        Bigha: "बिघा (Bigha)",
      },
      smartphoneLabel: "के तपाईंसँग स्मार्टफोन छ?",
      smartphoneYes: "छ (Yes)",
      smartphoneNo: "छैन (No)",
      consentText:
        "यो परियोजनाको अध्ययन र सुधारका लागि मेरो नाम नखुलाई (गोप्य रूपमा) मेरो जानकारी प्रयोग गर्न म अनुमति दिन्छु।",
      submitBtn: "खाता दर्ता गर्नुहोस्",
      alreadyRegistered: "पहिले नै खाता छ?",
      loginLink: "लगइन गर्नुहोस्",
      backHome: "गृहपृष्ठमा फर्कनुहोस्",
      provinces: {
        Koshi: "कोशी (Koshi)",
        Madhesh: "मधेश (Madhesh)",
        Bagmati: "बागमती (Bagmati)",
        Gandaki: "गण्डकी (Gandaki)",
        Lumbini: "लुम्बिनी (Lumbini)",
        Karnali: "कर्णाली (Karnali)",
        Sudurpashchim: "सुदूरपश्चिम (Sudurpashchim)",
      },
      errors: {
        bannerTitle: "कृपया तलका त्रुटिहरू सच्याउनुहोस्:",
        fullNameLength: "पूरा नाम २ देखि ६० अक्षरभित्र हुनुपर्छ।",
        phoneInvalid: "९८ वा ९७ बाट सुरु हुने ठीक १० अङ्कको मोबाइल नम्बर लेख्नुहोस्।",
        passwordLength: "पासवर्ड कम्तीमा ८ अक्षरको हुनुपर्छ।",
        confirmPasswordMismatch: "दुवै पासवर्ड मेल खाएनन्।",
        provinceRequired: "कृपया प्रदेश छान्नुहोस्।",
        districtRequired: "कृपया जिल्ला छान्नुहोस्।",
        cropsRequired: "कृपया कम्तीमा एउटा बाली छान्नुहोस्।",
        landAreaPositive: "जग्गाको क्षेत्रफल ० भन्दा बढी हुनुपर्छ।",
        landUnitRequired: "क्षेत्रफल लेख्नुभएपछि एकाइ छान्न अनिवार्य छ।",
        consentRequired: "अगाडि बढ्न अनुमति बक्समा टिक लगाउनुहोस्।",
      },
      success: {
        badge: "फारम जाँच सफल",
        title: "तपाईंको विवरण ठीक छ!",
        message:
          "अहिले यो फ्रन्टएन्ड नमुना मात्र हो—खाता सेभ गर्ने ब्याकएन्ड सेवा छिट्टै जोडिनेछ।",
        editAgain: "विवरण सच्याउनुहोस्",
      },
      sections: {
        personalNum: "०१",
        personalTitle: "व्यक्तिगत र खाता विवरण",
        locationNum: "०२",
        locationTitle: "तपाईंको ठेगाना",
        farmingNum: "०३",
        farmingTitle: "खेती र जग्गा विवरण",
      },
      sidebar: {
        heading: "खेतदृष्टिमा स्वागत छ",
        body: "एक पटक दर्ता भएपछि तपाईंले बालीको पातको फोटो र लक्षण पठाएर रोग पहिचान र मलखादको सल्लाह पाउन सक्नुहुनेछ।",
        points: [
          "फोटो वा लक्षणबाट बाली जाँच",
          "नेपालीमै उपचार र मलखादको सल्लाह",
          "रोपनी र आना अनुसार सरल हिसाब",
        ],
      },
    },
    loginForm: {
      title: "खाता लगइन",
      subtitle:
        "आफ्नो मोबाइल नम्बर र पासवर्ड राखेर खेतदृष्टिमा प्रवेश गर्नुहोस्।",
      phoneLabel: "मोबाइल नम्बर",
      phonePlaceholder: "98XXXXXXXX",
      phoneHint: "दर्ता गर्दा प्रयोग गरेको ९८ वा ९७ बाट सुरु हुने १० अङ्क।",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "आफ्नो पासवर्ड लेख्नुहोस्",
      submitBtn: "लगइन गर्नुहोस्",
      noAccount: "नयाँ प्रयोगकर्ता हुनुहुन्छ?",
      registerLink: "यहाँ दर्ता गर्नुहोस्",
      backHome: "गृहपृष्ठमा फर्कनुहोस्",
      unifiedNote:
        "किसान, कृषि विज्ञ र एडमिन सबैका लागि यही एउटा लगइन पृष्ठ प्रयोग हुनेछ।",
      sidebar: {
        heading: "फेरि स्वागत छ",
        body: "तपाईंको अघिल्लो बाली जाँच र कृषि विज्ञको सल्लाह एउटै ठाउँमा सुरक्षित रहन्छ।",
        points: [
          "आलु, गोलभेडा र मकैको रोग जाँच",
          "प्रणाली अनिश्चित हुँदा विज्ञको सुझाव",
          "सरल र सफा नेपाली भाषामा नतिजा",
        ],
      },
      errors: {
        bannerTitle: "कृपया तलका विवरण जाँच गर्नुहोस्:",
        phoneInvalid: "९८ वा ९७ बाट सुरु हुने ठीक १० अङ्कको मोबाइल नम्बर लेख्नुहोस्।",
        passwordLength: "पासवर्ड कम्तीमा ८ अक्षरको हुनुपर्छ।",
      },
      success: {
        badge: "लगइन जाँच सफल",
        title: "तपाईंको विवरण ठीक छ!",
        message:
          "अहिले यो फ्रन्टएन्ड नमुना मात्र हो—वास्तविक लगइन सेवा छिट्टै जोडिनेछ।",
        editAgain: "विवरण बदल्नुहोस्",
      },
      forgot: {
        linkLabel: "पासवर्ड बिर्सनुभयो?",
        badge: "छिट्टै आउँदैछ",
        title: "पासवर्ड रिसेट",
        subtitle:
          "तपाईंको दर्ता गरिएको मोबाइल नम्बर लेख्नुहोस्। SMS / OTP बाट पासवर्ड रिसेट गर्ने सुविधा ब्याकएन्ड जोडिएपछि चल्नेछ।",
        submitBtn: "रिसेट अनुरोध पठाउनुहोस्",
        backToLogin: "लगइनमा फर्कनुहोस्",
        successTitle: "मोबाइल नम्बर जाँच भयो!",
        successMessage:
          "पासवर्ड रिसेट (OTP) सेवा अहिले निर्माणको चरणमा छ—यो सुविधा छिट्टै आउँदैछ।",
      },
    },
    scan: {
      prototypeBadge: "प्रोटोटाइप",
      title: "पातको फोटोबाट बाली जाँच",
      subtitle: "बाली छान्नुहोस् र एउटा रोग लागेको पातको सफा फोटो पठाउनुहोस्।",
      step1Label: "पाइला १ — बाली छान्नुहोस्",
      crops: {
        potato: {
          name: "आलु",
          secondary: "Potato",
        },
        tomato: {
          name: "गोलभेडा",
          secondary: "Tomato",
        },
        maize: {
          name: "मकै",
          secondary: "Maize",
        },
      },
      step2Label: "पाइला २ — पातको फोटो राख्नुहोस्",
      dropZoneTitle: "यहाँ पातको फोटो राख्नुहोस् वा छान्नुहोस्",
      dropZoneHint: "कम्प्युटरमा फोटो तानेर यहाँ छोड्न पनि सक्नुहुन्छ (JPG, PNG, WEBP — अधिकतम ८ MB)",
      takePhotoBtn: "फोटो खिच्नुहोस्",
      chooseGalleryBtn: "ग्यालरीबाट छान्नुहोस्",
      tipsTitle: "सफा फोटो खिच्ने तरिका",
      tips: [
        "एउटै पात मात्र देखाउनुहोस्",
        "पात नजिकैबाट खिच्नुहोस्",
        "राम्रो दिनको उज्यालोमा खिच्नुहोस्",
        "पछाडिको भाग सफा र सरल राख्नुहोस्",
        "फल होइन, पात मात्र राख्नुहोस्",
      ],
      previewAlt: "छानिएको पातको फोटो",
      removeChangeBtn: "फोटो हटाउनुहोस् / बदल्नुहोस्",
      validation: {
        invalidType: "कृपया JPG, PNG वा WEBP फोटो मात्र छान्नुहोस्।",
        tooLarge: "फोटो ८ MB भन्दा सानो हुनुपर्छ। कृपया अर्को फोटो छान्नुहोस्।",
      },
      checkBtn: "जाँच गर्नुहोस्",
      loadingText:
        "तपाईंको पात जाँच हुँदैछ... पहिलो पटक जाँच गर्दा अलि बढी समय लाग्न सक्छ।",
      errors: {
        network:
          "जाँच सेवामा सम्पर्क हुन सकेन। कृपया एकछिन पछि फेरि प्रयास गर्नुहोस्।",
        badRequest:
          "यो फोटो जाँच गर्न मिलेन। कृपया ८ MB भन्दा सानो सफा पातको फोटो पठाउनुहोस्।",
        server:
          "जाँच सेवामा अहिले समस्या आएको छ। कृपया एकछिन पछि फेरि प्रयास गर्नुहोस्।",
        timeout:
          "जाँच गर्न धेरै समय लाग्यो। इन्टरनेट सुस्त हुन सक्छ—कृपया फेरि प्रयास गर्नुहोस्।",
      },
      result: {
        title: "फोटो जाँचको नतिजा",
        scanAnotherBtn: "अर्को फोटो जाँच गर्नुहोस्",
        photoAlt: "जाँच गरिएको पातको फोटो",
        cropLabel: "बाली",
        healthyTitle: "पात स्वस्थ जस्तो देखिन्छ",
        healthyNote: "यो नतिजाले रोग नदेखिएको र बाली स्वस्थ देखिएको सङ्केत गर्छ।",
        uncertainBanner:
          "प्रणाली यकिन हुन सकेन। कृपया एउटै पातको अझ सफा फोटो फेरि खिच्नुहोस्, वा कृषि विज्ञलाई सोध्नुहोस्।",
        top3Heading: "मोडलको अनुमान (शीर्ष ३)",
        estimateLabel: "मोडलको अनुमान",
        honestyNote:
          "यो प्रयोगशालाका फोटोमा तालिम दिइएको प्रारम्भिक प्रोटोटाइप हो। अङ्क धेरै देखिए पनि यो गलत हुन सक्छ।",
        treatmentTitle: "उपचार",
        fertilizerTitle: "मलखाद",
        comingSoon: "छिट्टै आउँदैछ",
        comingSoonNote: "यो प्रोटोटाइपमा अहिले उपलब्ध छैन।",
        askExpertBtn: "विज्ञलाई सोध्नुहोस्",
      },
    },
  },

  en: {
    brand: {
      name: "KhetDrishti",
      latinName: "खेतदृष्टि",
      logoAlt: "KhetDrishti logo showing a sprout inside an eye over terraced fields",
    },
    nav: {
      howItWorks: "How it works",
      features: "Features",
      crops: "Crops",
      faq: "FAQ",
      login: "Login",
      register: "Register",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      languageLabel: "Select language",
    },
    hero: {
      // Exact English copy required for hero
      headline: "Know your crop's disease from a photo.",
      subtext:
        "Upload a leaf photo or describe the symptoms. Get the diagnosis, treatment and fertilizer amount in Nepali.",
      primaryBtn: "Scan with a photo",
      secondaryBtn: "Check by symptoms",
      // Illustrative sample preview card (not real data)
      sampleBadge: "Sample preview",
      sampleCaption: "Example layout only",
      sampleCropLabel: "Crop",
      sampleCropValue: "Potato",
      sampleDiseaseLabel: "Issue shown",
      sampleDiseaseValue: "Late Blight (Sample)",
      sampleConfidenceLabel: "Match level",
      sampleConfidenceValue: "High (sample)",
      sampleTreatmentLabel: "Treatment",
      sampleTreatmentValue: "Remove infected leaves early and follow safe field care advice.",
      sampleFertilizerLabel: "Fertilizer",
      sampleFertilizerValue: "Estimated dose based on your land size in Ropani / Aana.",
    },
    howItWorks: {
      title: "How it works",
      subtitle: "Three plain steps to check what is troubling your crop.",
      steps: [
        {
          number: "01",
          title: "Send a photo or symptoms",
          description:
            "Take a clear photo of the affected leaf, or write down the symptoms if you cannot take a photo.",
        },
        {
          number: "02",
          title: "Disease identified",
          description:
            "The system checks your photo or symptom notes and points out the likely crop issue in simple words.",
        },
        {
          number: "03",
          title: "Care & fertilizer plan",
          description:
            "Read step-by-step care advice and see a fertilizer estimate for your land area in Nepali.",
        },
      ],
    },
    features: {
      title: "What KhetDrishti offers",
      subtitle: "Built to stay clear and practical on everyday phones in the field.",
      comingSoon: "Coming soon",
      items: [
        {
          title: "Photo diagnosis",
          description:
            "Snap a leaf photo from your phone to screen for common crop diseases.",
          comingSoon: false,
        },
        {
          title: "Symptom check in Nepali, Roman Nepali & English",
          description:
            "No photo handy? Type or pick symptoms in Nepali, Roman Nepali, or English.",
          comingSoon: false,
        },
        {
          title: "Practical treatment advice",
          description:
            "Clear, everyday instructions on managing the problem and keeping nearby plants safe.",
          comingSoon: false,
        },
        {
          title: "Fertilizer calculator (Ropani / Aana)",
          description:
            "Enter your field size in local units—Ropani or Aana—to get an estimated fertilizer amount.",
          comingSoon: false,
        },
        {
          title: "Expert help when unsure",
          description:
            "When a photo is unclear or confidence is low, the case goes to an agriculture expert instead of guessing.",
          comingSoon: false,
        },
        {
          title: "Nepali audio guide",
          description:
            "Listen to the diagnosis and instructions read aloud in plain Nepali.",
          comingSoon: true,
        },
      ],
    },
    crops: {
      title: "Crops we start with",
      subtitle: "Focusing first on three widely grown crops across Nepal.",
      items: [
        {
          id: "potato" as const,
          name: "Potato",
          englishName: "आलु",
          description:
            "Checks for leaf spots, blight, wilting, and land-based fertilizer guidance.",
        },
        {
          id: "tomato" as const,
          name: "Tomato",
          englishName: "गोलभेडा",
          description:
            "Screening for yellowing leaves, dark spots, and leaf curl symptoms.",
        },
        {
          id: "maize" as const,
          name: "Maize",
          englishName: "मकै",
          description:
            "Spotting leaf streaks, rust, and common field damage in maize crops.",
        },
      ],
    },
    expertHelp: {
      title: "What happens when the system is not sure?",
      description:
        "Field photos are not always clear, and symptoms can overlap. Instead of giving a risky guess, KhetDrishti forwards uncertain cases to an agriculture expert for review.",
      pointOne: "Uncertain cases go directly to an expert",
      pointTwo: "Guidance is shared back in clear, simple Nepali",
    },
    faq: {
      title: "Common questions",
      subtitle: "Quick answers before you get started.",
      items: [
        {
          question: "Does this work well on a mobile phone?",
          answer:
            "Yes. Buttons are large, text has high contrast, and pages are kept light for everyday phones.",
        },
        {
          question: "Can I check a crop without taking a photo?",
          answer:
            "Yes. You can enter or pick symptoms in Nepali, Roman Nepali, or English.",
        },
        {
          question: "How is the fertilizer amount calculated?",
          answer:
            "You enter your field area in Ropani or Aana, and the calculator estimates the amount for your crop.",
        },
        {
          question: "Should I apply chemicals based only on this page?",
          answer:
            "No. The advice is for guidance only. Always confirm with your nearest Krishi Gyan Kendra or an agriculture technician first.",
        },
      ],
    },
    disclaimer: {
      label: "Important Notice",
      // Exact English disclaimer copy required
      text: "The advice from this system is for guidance only. Before using any pesticide or fertilizer, consult your nearest Krishi Gyan Kendra or an agriculture technician.",
    },
    footer: {
      description:
        "Simple crop disease identification, care advice, and fertilizer guidance in Nepali.",
      linksTitle: "Links",
      home: "Home",
      login: "Login",
      register: "Register",
      copyright: "© 2026 KhetDrishti. All rights reserved.",
    },
    placeholders: {
      backHome: "Back to Home",
      comingSoonBadge: "Coming soon",
      scan: {
        title: "Crop Disease Scan",
        message: "Photo diagnosis is coming soon.",
        detail:
          "This is a placeholder page. Once the diagnosis backend is connected, you will be able to upload a leaf photo or enter symptoms here.",
      },
      login: {
        title: "Login",
        message: "Coming soon.",
        detail:
          "Login is not active yet. A single sign-in page for farmers, experts, and admins will be added here later.",
      },
      register: {
        title: "Register",
        message: "Coming soon.",
        detail:
          "Registration is not active yet. New accounts will open here soon.",
      },
    },
    registerForm: {
      title: "Farmer Registration",
      subtitle:
        "Enter your basic details to join KhetDrishti. Fields marked with * are required.",
      optionalTag: "(Optional)",
      fullNameLabel: "Full name",
      fullNamePlaceholder: "e.g. Ram Bahadur Tamang",
      phoneLabel: "Phone number",
      phonePlaceholder: "98XXXXXXXX",
      phoneHint: "10 digits starting with 98 or 97.",
      passwordLabel: "Password",
      passwordPlaceholder: "Minimum 8 characters",
      showPassword: "Show password",
      hidePassword: "Hide password",
      confirmPasswordLabel: "Confirm password",
      confirmPasswordPlaceholder: "Re-enter your password",
      provinceLabel: "Province",
      provincePlaceholder: "Select province",
      districtLabel: "District",
      districtPlaceholder: "Select district",
      districtDisabledHint: "Select a province first",
      palikaLabel: "Palika / Municipality",
      palikaPlaceholder: "e.g. Banepa Municipality",
      cropsLabel: "Crops you grow",
      cropsHint: "Select at least one crop.",
      cropOptions: {
        potato: "Potato",
        tomato: "Tomato",
        maize: "Maize",
        other: "Other",
      },
      landAreaLabel: "Land area",
      landAreaPlaceholder: "e.g. 4",
      landUnitLabel: "Unit",
      landUnitPlaceholder: "Select unit",
      landUnits: {
        Ropani: "Ropani",
        Aana: "Aana",
        Kattha: "Kattha",
        Bigha: "Bigha",
      },
      smartphoneLabel: "Do you have a smartphone?",
      smartphoneYes: "Yes",
      smartphoneNo: "No",
      consentText:
        "I allow my information to be used anonymously (without my name) for the study and improvement of this project.",
      submitBtn: "Register",
      alreadyRegistered: "Already have an account?",
      loginLink: "Login",
      backHome: "Back to Home",
      provinces: {
        Koshi: "Koshi",
        Madhesh: "Madhesh",
        Bagmati: "Bagmati",
        Gandaki: "Gandaki",
        Lumbini: "Lumbini",
        Karnali: "Karnali",
        Sudurpashchim: "Sudurpashchim",
      },
      errors: {
        bannerTitle: "Please fix the following before continuing:",
        fullNameLength: "Full name must be between 2 and 60 characters.",
        phoneInvalid: "Enter a valid 10-digit phone number starting with 98 or 97.",
        passwordLength: "Password must be at least 8 characters.",
        confirmPasswordMismatch: "Passwords do not match.",
        provinceRequired: "Please select a province.",
        districtRequired: "Please select a district.",
        cropsRequired: "Please select at least one crop.",
        landAreaPositive: "Land area must be greater than 0.",
        landUnitRequired: "Please select a unit when entering land area.",
        consentRequired: "Please check the consent box to continue.",
      },
      success: {
        badge: "Validation Passed",
        title: "Your form details look good!",
        message:
          "This is a frontend-only form—backend account creation is not connected yet.",
        editAgain: "Edit details",
      },
      sections: {
        personalNum: "01",
        personalTitle: "Personal & account details",
        locationNum: "02",
        locationTitle: "Your location",
        farmingNum: "03",
        farmingTitle: "Farming & land details",
      },
      sidebar: {
        heading: "Welcome to KhetDrishti",
        body: "Register once to check crop leaf photos or symptoms and receive simple Nepali treatment and fertilizer advice.",
        points: [
          "Screen crop issues by photo or symptoms",
          "Clear treatment steps in simple Nepali",
          "Fertilizer estimates in Ropani and Aana",
        ],
      },
    },
    loginForm: {
      title: "Sign in to KhetDrishti",
      subtitle: "Enter your phone number and password to continue.",
      phoneLabel: "Phone number",
      phonePlaceholder: "98XXXXXXXX",
      phoneHint: "10-digit number starting with 98 or 97.",
      passwordLabel: "Password",
      passwordPlaceholder: "Enter your password",
      submitBtn: "Login",
      noAccount: "New to KhetDrishti?",
      registerLink: "Create an account",
      backHome: "Back to Home",
      unifiedNote:
        "One shared sign-in page for farmers, agriculture experts, and admins.",
      sidebar: {
        heading: "Welcome back",
        body: "Access your saved crop checks, fertilizer estimates, and expert follow-ups in one place.",
        points: [
          "Leaf & symptom checks for Potato, Tomato, and Maize",
          "Expert review when the system is unsure",
          "Clear guidance in Nepali and English",
        ],
      },
      errors: {
        bannerTitle: "Please fix the following before continuing:",
        phoneInvalid: "Enter a valid 10-digit phone number starting with 98 or 97.",
        passwordLength: "Password must be at least 8 characters.",
      },
      success: {
        badge: "Validation Passed",
        title: "Your login details look good!",
        message:
          "This is a frontend-only form—backend authentication is not connected yet.",
        editAgain: "Edit details",
      },
      forgot: {
        linkLabel: "Forgot password?",
        badge: "Coming soon",
        title: "Reset password",
        subtitle:
          "Enter your registered phone number. SMS / OTP password reset will be available once the backend is connected.",
        submitBtn: "Request reset",
        backToLogin: "Back to Login",
        successTitle: "Phone number checked!",
        successMessage:
          "Password reset via OTP is not connected yet—this feature is coming soon.",
      },
    },
    scan: {
      prototypeBadge: "Prototype",
      title: "Check your crop from a leaf photo",
      subtitle: "Choose your crop and add one clear leaf photo to check.",
      step1Label: "Step 1 — Choose your crop",
      crops: {
        potato: {
          name: "Potato",
          secondary: "आलु",
        },
        tomato: {
          name: "Tomato",
          secondary: "गोलभेडा",
        },
        maize: {
          name: "Maize",
          secondary: "मकै",
        },
      },
      step2Label: "Step 2 — Add a leaf photo",
      dropZoneTitle: "Drop a leaf photo here or choose below",
      dropZoneHint: "Desktop users can drag and drop a photo here (JPG, PNG, WEBP, max 8 MB)",
      takePhotoBtn: "Take photo",
      chooseGalleryBtn: "Choose from gallery",
      tipsTitle: "Photo tips",
      tips: [
        "One leaf only",
        "Close up",
        "Good daylight",
        "Simple background",
        "Leaf (not fruit) only",
      ],
      previewAlt: "Selected leaf photo preview",
      removeChangeBtn: "Remove / Change",
      validation: {
        invalidType: "Please choose a JPG, PNG, or WEBP image only.",
        tooLarge: "The photo must be 8 MB or smaller. Please choose a smaller photo.",
      },
      checkBtn: "Check",
      loadingText:
        "Checking your leaf... the first check can take a little longer",
      errors: {
        network:
          "Could not reach the checking service. Please try again in a moment.",
        badRequest:
          "Could not check this photo. Please send a valid leaf image under 8 MB.",
        server:
          "The checking service had a problem. Please try again in a moment.",
        timeout:
          "The check took too long. Please try again in a moment.",
      },
      result: {
        title: "Leaf check result",
        scanAnotherBtn: "Scan another photo",
        photoAlt: "Checked leaf photo",
        cropLabel: "Crop",
        healthyTitle: "Leaf looks healthy",
        healthyNote: "The top match indicates a healthy-looking leaf rather than a disease.",
        uncertainBanner:
          "The system is not sure. Please retake a clearer photo of one leaf, or ask an agriculture expert.",
        top3Heading: "Model's estimate (Top 3)",
        estimateLabel: "Model's estimate",
        honestyNote:
          "This is an early prototype trained on laboratory photos. It can be wrong, even when the number looks high.",
        treatmentTitle: "Treatment",
        fertilizerTitle: "Fertilizer",
        comingSoon: "Coming soon",
        comingSoonNote: "Not included in this early prototype yet.",
        askExpertBtn: "Ask an expert",
      },
    },
  },
} as const;

export type TranslationContent = (typeof translations)[Language];
