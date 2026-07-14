'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Settings, 
  Home, 
  HelpCircle, 
  Scale, 
  ShieldAlert, 
  Plus, 
  Trash2, 
  Edit3, 
  ArrowUp, 
  ArrowDown, 
  Save, 
  Loader2,
  Palette,
  ArrowLeft,
  ArrowRight,
  Upload,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

import { 
  useGetAllCmsQuery, 
  useUpdateCmsByKeyMutation,
  useUploadImageMutation
} from '@/features/cms/cmsApi';

interface FaqItem {
  question: string;
  answer: string;
}

interface TermsSection {
  title: string;
  content: string;
}

interface PrivacySection {
  number: string;
  title: string;
  content: string;
}

export default function SettingsPage() {
  const { data: cmsRes, isLoading, refetch } = useGetAllCmsQuery();
  const [updateCms, { isLoading: isUpdating }] = useUpdateCmsByKeyMutation();
  const [uploadImage, { isLoading: isUploadingImage }] = useUploadImageMutation();

  const cmsData = cmsRes?.data || {};

  // Tab states
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroImages, setHeroImages] = useState<string[]>([]);
  const [showPromoBanner, setShowPromoBanner] = useState(false);
  const [promoBannerText, setPromoBannerText] = useState('');
  const [promoBannerLink, setPromoBannerLink] = useState('');

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [termsSections, setTermsSections] = useState<TermsSection[]>([]);
  const [privacySections, setPrivacySections] = useState<PrivacySection[]>([]);

  // Site Config states
  const [platformName, setPlatformName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactAddress, setContactAddress] = useState('');
  const [footerText, setFooterText] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [enableContractorRegistration, setEnableContractorRegistration] = useState(true);
  const [enableUserReviews, setEnableUserReviews] = useState(true);

  // Modal / Dialog states for creating/editing items
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [faqEditIndex, setFaqEditIndex] = useState<number | null>(null);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');

  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [termsEditIndex, setTermsEditIndex] = useState<number | null>(null);
  const [termsTitle, setTermsTitle] = useState('');
  const [termsContent, setTermsContent] = useState('');

  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [privacyEditIndex, setPrivacyEditIndex] = useState<number | null>(null);
  const [privacyNumber, setPrivacyNumber] = useState('');
  const [privacyTitle, setPrivacyTitle] = useState('');
  const [privacyContent, setPrivacyContent] = useState('');

  // Sync state with query data when loaded
  useEffect(() => {
    if (cmsRes?.data) {
      const home = cmsRes.data.homepage || {};
      setHeroTitle(home.heroTitle || '');
      setHeroSubtitle(home.heroSubtitle || '');
      setHeroImages(home.heroImages || ['/banner.jpg']);
      setShowPromoBanner(!!home.showPromoBanner);
      setPromoBannerText(home.promoBannerText || '');
      setPromoBannerLink(home.promoBannerLink || '');

      setFaqs(cmsRes.data.faqs || []);
      setTermsSections(cmsRes.data.terms?.sections || []);
      setPrivacySections(cmsRes.data.privacy?.sections || []);

      const config = cmsRes.data.siteConfig || {};
      setPlatformName(config.platformName || '');
      setLogoUrl(config.logoUrl || '');
      setPrimaryColor(config.primaryColor || '');
      setContactEmail(config.contactEmail || '');
      setContactPhone(config.contactPhone || '');
      setContactAddress(config.contactAddress || '');
      setFooterText(config.footerText || '');
      setFacebookUrl(config.facebookUrl || '');
      setTwitterUrl(config.twitterUrl || '');
      setInstagramUrl(config.instagramUrl || '');
      setLinkedinUrl(config.linkedinUrl || '');
      setEnableContractorRegistration(config.enableContractorRegistration !== false);
      setEnableUserReviews(config.enableUserReviews !== false);
    }
  }, [cmsRes]);

  // Handlers
  const handleUploadHeroImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error("File is too large. Max size is 5MB.");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type. Only JPG, PNG, and WebP are allowed.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await uploadImage(formData).unwrap();
      if (res.success && res.data?.url) {
        setHeroImages((prev) => [...prev, res.data.url]);
        toast.success("Image uploaded successfully!");
      } else {
        toast.error("Failed to upload image.");
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to upload image");
    } finally {
      if (e.target) e.target.value = "";
    }
  };

  const handleDeleteHeroImage = (indexToDelete: number) => {
    if (heroImages.length <= 1) {
      toast.warning("You must keep at least one hero section image.");
      return;
    }
    setHeroImages((prev) => prev.filter((_, idx) => idx !== indexToDelete));
    toast.info("Image removed from current list. Remember to save changes.");
  };

  const handleMoveHeroImage = (index: number, direction: 'left' | 'right') => {
    const newIndex = direction === 'left' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= heroImages.length) return;

    const updatedImages = [...heroImages];
    const temp = updatedImages[index];
    updatedImages[index] = updatedImages[newIndex];
    updatedImages[newIndex] = temp;
    setHeroImages(updatedImages);
  };

  const handleSaveHomepage = async () => {
    try {
      const payload = {
        heroTitle,
        heroSubtitle,
        heroImages,
        showPromoBanner,
        promoBannerText,
        promoBannerLink
      };
      await updateCms({ key: 'homepage', value: payload }).unwrap();
      toast.success('Homepage and Banner CMS updated successfully!');
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to update Homepage CMS');
    }
  };

  const handleSaveSiteConfig = async () => {
    try {
      const payload = {
        platformName,
        logoUrl,
        primaryColor,
        contactEmail,
        contactPhone,
        contactAddress,
        footerText,
        facebookUrl,
        twitterUrl,
        instagramUrl,
        linkedinUrl,
        enableContractorRegistration,
        enableUserReviews
      };
      await updateCms({ key: 'siteConfig', value: payload }).unwrap();
      toast.success('Platform customizations updated successfully!');
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to update Customizations');
    }
  };

  const handleSaveFaqs = async () => {
    try {
      await updateCms({ key: 'faqs', value: faqs }).unwrap();
      toast.success('FAQs CMS updated successfully!');
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to update FAQs CMS');
    }
  };

  const handleSaveTerms = async () => {
    try {
      const payload = {
        title: 'Terms of Service',
        sections: termsSections
      };
      await updateCms({ key: 'terms', value: payload }).unwrap();
      toast.success('Terms of Service CMS updated successfully!');
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to update Terms CMS');
    }
  };

  const handleSavePrivacy = async () => {
    try {
      const payload = {
        title: 'Privacy Policy',
        sections: privacySections
      };
      await updateCms({ key: 'privacy', value: payload }).unwrap();
      toast.success('Privacy Policy CMS updated successfully!');
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to update Privacy CMS');
    }
  };

  // FAQ CRUD functions
  const openAddFaq = () => {
    setFaqEditIndex(null);
    setFaqQuestion('');
    setFaqAnswer('');
    setFaqModalOpen(true);
  };

  const openEditFaq = (index: number) => {
    setFaqEditIndex(index);
    setFaqQuestion(faqs[index].question);
    setFaqAnswer(faqs[index].answer);
    setFaqModalOpen(true);
  };

  const handleSaveFaqModal = () => {
    if (!faqQuestion || !faqAnswer) {
      toast.error('Both Question and Answer are required');
      return;
    }
    const newList = [...faqs];
    if (faqEditIndex !== null) {
      newList[faqEditIndex] = { question: faqQuestion, answer: faqAnswer };
    } else {
      newList.push({ question: faqQuestion, answer: faqAnswer });
    }
    setFaqs(newList);
    setFaqModalOpen(false);
  };

  const handleDeleteFaq = (index: number) => {
    const newList = faqs.filter((_, idx) => idx !== index);
    setFaqs(newList);
  };

  const moveFaq = (index: number, direction: 'up' | 'down') => {
    const newList = [...faqs];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= faqs.length) return;
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    setFaqs(newList);
  };

  // Terms CRUD functions
  const openAddTerms = () => {
    setTermsEditIndex(null);
    setTermsTitle('');
    setTermsContent('');
    setTermsModalOpen(true);
  };

  const openEditTerms = (index: number) => {
    setTermsEditIndex(index);
    setTermsTitle(termsSections[index].title);
    setTermsContent(termsSections[index].content);
    setTermsModalOpen(true);
  };

  const handleSaveTermsModal = () => {
    if (!termsTitle || !termsContent) {
      toast.error('Both Title and Content are required');
      return;
    }
    const newList = [...termsSections];
    if (termsEditIndex !== null) {
      newList[termsEditIndex] = { title: termsTitle, content: termsContent };
    } else {
      newList.push({ title: termsTitle, content: termsContent });
    }
    setTermsSections(newList);
    setTermsModalOpen(false);
  };

  const handleDeleteTerms = (index: number) => {
    const newList = termsSections.filter((_, idx) => idx !== index);
    setTermsSections(newList);
  };

  const moveTerms = (index: number, direction: 'up' | 'down') => {
    const newList = [...termsSections];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= termsSections.length) return;
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    setTermsSections(newList);
  };

  // Privacy CRUD functions
  const openAddPrivacy = () => {
    setPrivacyEditIndex(null);
    setPrivacyNumber('');
    setPrivacyTitle('');
    setPrivacyContent('');
    setPrivacyModalOpen(true);
  };

  const openEditPrivacy = (index: number) => {
    setPrivacyEditIndex(index);
    setPrivacyNumber(privacySections[index].number);
    setPrivacyTitle(privacySections[index].title);
    setPrivacyContent(privacySections[index].content);
    setPrivacyModalOpen(true);
  };

  const handleSavePrivacyModal = () => {
    if (!privacyNumber || !privacyTitle || !privacyContent) {
      toast.error('All fields are required');
      return;
    }
    const newList = [...privacySections];
    if (privacyEditIndex !== null) {
      newList[privacyEditIndex] = { number: privacyNumber, title: privacyTitle, content: privacyContent };
    } else {
      newList.push({ number: privacyNumber, title: privacyTitle, content: privacyContent });
    }
    setPrivacySections(newList);
    setPrivacyModalOpen(false);
  };

  const handleDeletePrivacy = (index: number) => {
    const newList = privacySections.filter((_, idx) => idx !== index);
    setPrivacySections(newList);
  };

  const movePrivacy = (index: number, direction: 'up' | 'down') => {
    const newList = [...privacySections];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= privacySections.length) return;
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    setPrivacySections(newList);
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading CMS content...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Settings className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold">CMS & Site Configuration</h1>
          <p className="text-xs text-muted-foreground">
            Manage public website text, promotional banners, FAQs, and legal policies
          </p>
        </div>
      </div>

      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid grid-cols-5 max-w-4xl border-b rounded-none bg-transparent h-10 p-0 mb-6">
          <TabsTrigger 
            value="homepage" 
            className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Home className="h-4 w-4 mr-2" />
            Homepage & Banner
          </TabsTrigger>
          <TabsTrigger 
            value="customization" 
            className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Palette className="h-4 w-4 mr-2" />
            Branding & Config
          </TabsTrigger>
          <TabsTrigger 
            value="faqs" 
            className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <HelpCircle className="h-4 w-4 mr-2" />
            FAQs
          </TabsTrigger>
          <TabsTrigger 
            value="terms" 
            className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Scale className="h-4 w-4 mr-2" />
            Terms of Service
          </TabsTrigger>
          <TabsTrigger 
            value="privacy" 
            className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <ShieldAlert className="h-4 w-4 mr-2" />
            Privacy Policy
          </TabsTrigger>
        </TabsList>

        {/* 1. Homepage & Banners */}
        <TabsContent value="homepage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Homepage Hero Content</CardTitle>
              <CardDescription>Edit the main hero title and subtitle on the landing page</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="heroTitle">Hero Title</Label>
                <Input 
                  id="heroTitle" 
                  value={heroTitle} 
                  onChange={(e) => setHeroTitle(e.target.value)} 
                  placeholder="Enter main hero title..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="heroSubtitle">Hero Subtitle</Label>
                <Textarea 
                  id="heroSubtitle" 
                  value={heroSubtitle} 
                  onChange={(e) => setHeroSubtitle(e.target.value)} 
                  placeholder="Enter main hero description/subtitle..."
                  rows={3}
                />
              </div>
              <div className="space-y-3 pt-2">
                <Label>Hero Background Images</Label>
                <p className="text-xs text-muted-foreground">
                  Upload up to 6 high-quality banner images. The hero section will automatically crossfade between them.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-1">
                  {heroImages.map((url, index) => (
                    <div key={index} className="relative group aspect-video rounded-lg overflow-hidden border bg-muted/40 shadow-sm transition-all hover:shadow-md">
                      <img
                        src={url}
                        alt={`Hero image ${index + 1}`}
                        className="object-cover h-full w-full"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                        <span className="text-[10px] font-semibold text-white/80 bg-black/40 px-2 py-0.5 rounded">
                          Slide {index + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {index > 0 && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="icon"
                              className="h-7 w-7 rounded bg-white/20 hover:bg-white/40 text-white border-0"
                              onClick={() => handleMoveHeroImage(index, 'left')}
                              title="Move left"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          {index < heroImages.length - 1 && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="icon"
                              className="h-7 w-7 rounded bg-white/20 hover:bg-white/40 text-white border-0"
                              onClick={() => handleMoveHeroImage(index, 'right')}
                              title="Move right"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="h-7 w-7 rounded bg-red-600/80 hover:bg-red-600 text-white border-0"
                            onClick={() => handleDeleteHeroImage(index)}
                            title="Delete image"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {heroImages.length < 6 && (
                    <label className={cn(
                      "flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/20 rounded-lg aspect-video hover:border-primary/50 hover:bg-muted/10 cursor-pointer transition-all relative text-muted-foreground hover:text-primary",
                      isUploadingImage && "pointer-events-none opacity-80"
                    )}>
                      {isUploadingImage ? (
                        <>
                          <Loader2 className="h-6 w-6 animate-spin mb-1.5" />
                          <span className="text-xs font-medium">Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="h-6 w-6 mb-1.5" />
                          <span className="text-xs font-medium">Add Image</span>
                          <span className="text-[10px] text-muted-foreground/80 mt-0.5">JPG, PNG, WebP (Max 5MB)</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleUploadHeroImage}
                        disabled={isUploadingImage}
                      />
                    </label>
                  )}
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button onClick={handleSaveHomepage} disabled={isUpdating} className="gap-2">
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Promotional Banner Notice</CardTitle>
              <CardDescription>Enable a notice bar at the top of the home page for announcements and offers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Show Banner</Label>
                  <p className="text-xs text-muted-foreground">Toggle visibility of the banner on the main page</p>
                </div>
                <Switch 
                  checked={showPromoBanner} 
                  onCheckedChange={setShowPromoBanner}
                />
              </div>

              {showPromoBanner && (
                <>
                  <div className="space-y-2 animate-fade-in">
                    <Label htmlFor="promoText">Banner Text</Label>
                    <Input 
                      id="promoText" 
                      value={promoBannerText} 
                      onChange={(e) => setPromoBannerText(e.target.value)} 
                      placeholder="e.g. Special Offer: 20% off Premium plan today!"
                    />
                  </div>
                  <div className="space-y-2 animate-fade-in">
                    <Label htmlFor="promoLink">Banner Redirect URL</Label>
                    <Input 
                      id="promoLink" 
                      value={promoBannerLink} 
                      onChange={(e) => setPromoBannerLink(e.target.value)} 
                      placeholder="e.g. /subscriptions"
                    />
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button onClick={handleSaveHomepage} disabled={isUpdating} className="gap-2">
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* 2. FAQs */}
        <TabsContent value="faqs">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Frequently Asked Questions</CardTitle>
                <CardDescription>Manage the list of FAQs displayed to consumers and contractors</CardDescription>
              </div>
              <Button size="sm" onClick={openAddFaq} className="gap-1.5">
                <Plus className="h-4 w-4" /> Add FAQ
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {faqs.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground border border-dashed rounded-lg">
                  No FAQs added yet. Click "Add FAQ" to get started.
                </div>
              ) : (
                <div className="space-y-3">
                  {faqs.map((faq, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 border rounded-xl bg-card shadow-xs">
                      <div className="flex-1 space-y-1">
                        <h4 className="font-semibold text-sm text-foreground">Q: {faq.question}</h4>
                        <p className="text-sm text-muted-foreground">A: {faq.answer}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8" 
                          disabled={idx === 0} 
                          onClick={() => moveFaq(idx, 'up')}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8" 
                          disabled={idx === faqs.length - 1} 
                          onClick={() => moveFaq(idx, 'down')}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:text-primary" 
                          onClick={() => openEditFaq(idx)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:text-destructive" 
                          onClick={() => handleDeleteFaq(idx)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button onClick={handleSaveFaqs} disabled={isUpdating} className="gap-2">
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* 3. Terms of Service */}
        <TabsContent value="terms">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Terms of Service sections</CardTitle>
                <CardDescription>Edit standard terms of service paragraphs shown on terms page</CardDescription>
              </div>
              <Button size="sm" onClick={openAddTerms} className="gap-1.5">
                <Plus className="h-4 w-4" /> Add Section
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {termsSections.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground border border-dashed rounded-lg">
                  No sections added yet. Click "Add Section" to get started.
                </div>
              ) : (
                <div className="space-y-3">
                  {termsSections.map((sec, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 border rounded-xl bg-card shadow-xs">
                      <div className="flex-1 space-y-1">
                        <h4 className="font-semibold text-sm text-foreground">{sec.title}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-line">{sec.content}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8" 
                          disabled={idx === 0} 
                          onClick={() => moveTerms(idx, 'up')}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8" 
                          disabled={idx === termsSections.length - 1} 
                          onClick={() => moveTerms(idx, 'down')}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:text-primary" 
                          onClick={() => openEditTerms(idx)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:text-destructive" 
                          onClick={() => handleDeleteTerms(idx)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button onClick={handleSaveTerms} disabled={isUpdating} className="gap-2">
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* 4. Privacy Policy */}
        <TabsContent value="privacy">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Privacy Policy sections</CardTitle>
                <CardDescription>Edit privacy policy segments and instructions shown on privacy page</CardDescription>
              </div>
              <Button size="sm" onClick={openAddPrivacy} className="gap-1.5">
                <Plus className="h-4 w-4" /> Add Section
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {privacySections.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground border border-dashed rounded-lg">
                  No sections added yet. Click "Add Section" to get started.
                </div>
              ) : (
                <div className="space-y-3">
                  {privacySections.map((sec, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 border rounded-xl bg-card shadow-xs">
                      <div className="flex-1 space-y-1">
                        <span className="text-xs font-semibold text-primary">{sec.number}</span>
                        <h4 className="font-semibold text-sm text-foreground">{sec.title}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-line">{sec.content}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8" 
                          disabled={idx === 0} 
                          onClick={() => movePrivacy(idx, 'up')}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8" 
                          disabled={idx === privacySections.length - 1} 
                          onClick={() => movePrivacy(idx, 'down')}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:text-primary" 
                          onClick={() => openEditPrivacy(idx)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:text-destructive" 
                          onClick={() => handleDeletePrivacy(idx)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button onClick={handleSavePrivacy} disabled={isUpdating} className="gap-2">
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* 5. Customizations & Branding */}
        <TabsContent value="customization" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Platform Branding</CardTitle>
              <CardDescription>Customize logo, theme color, and platform name</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="platformName">Platform Name</Label>
                  <Input 
                    id="platformName" 
                    value={platformName} 
                    onChange={(e) => setPlatformName(e.target.value)} 
                    placeholder="e.g. Mickanic"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="logoUrl">Logo Image URL</Label>
                  <Input 
                    id="logoUrl" 
                    value={logoUrl} 
                    onChange={(e) => setLogoUrl(e.target.value)} 
                    placeholder="e.g. /mickanic.png"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Accent / Theme Primary Color</Label>
                <div className="flex flex-wrap items-center gap-3">
                  {[
                    { name: 'Blue', value: '#2563eb' },
                    { name: 'Emerald', value: '#10b981' },
                    { name: 'Violet', value: '#8b5cf6' },
                    { name: 'Rose', value: '#f43f5e' },
                    { name: 'Amber', value: '#f59e0b' },
                    { name: 'Slate', value: '#475569' }
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setPrimaryColor(preset.value)}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer",
                        primaryColor === preset.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-muted-foreground/20 hover:bg-muted"
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: preset.value }}
                      />
                      {preset.name}
                    </button>
                  ))}
                  <div className="flex items-center gap-2 ml-4">
                    <Label htmlFor="customColor" className="text-xs text-muted-foreground">Custom Color:</Label>
                    <Input
                      id="customColor"
                      type="color"
                      value={primaryColor.startsWith('#') && primaryColor.length === 7 ? primaryColor : '#2563eb'}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-8 w-12 p-0 border-none cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      placeholder="#2563eb"
                      className="h-8 w-24 text-xs"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact Information & Social Links</CardTitle>
              <CardDescription>Configure contact channels and social media profiles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Support Email</Label>
                  <Input 
                    id="contactEmail" 
                    value={contactEmail} 
                    onChange={(e) => setContactEmail(e.target.value)} 
                    placeholder="e.g. admin@mickanic.ca"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone">Support Phone</Label>
                  <Input 
                    id="contactPhone" 
                    value={contactPhone} 
                    onChange={(e) => setContactPhone(e.target.value)} 
                    placeholder="e.g. 1-800-282-1376"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactAddress">Business Address</Label>
                <Input 
                  id="contactAddress" 
                  value={contactAddress} 
                  onChange={(e) => setContactAddress(e.target.value)} 
                  placeholder="e.g. 123 Auto Care Lane, Mechanic City"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="footerText">Footer Copyright Text</Label>
                <Input 
                  id="footerText" 
                  value={footerText} 
                  onChange={(e) => setFooterText(e.target.value)} 
                  placeholder="e.g. Copyright © 2026 Mickanic. All rights reserved."
                />
              </div>

              <Separator className="my-4" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="facebookUrl">Facebook URL</Label>
                  <Input 
                    id="facebookUrl" 
                    value={facebookUrl} 
                    onChange={(e) => setFacebookUrl(e.target.value)} 
                    placeholder="https://facebook.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twitterUrl">Twitter / X URL</Label>
                  <Input 
                    id="twitterUrl" 
                    value={twitterUrl} 
                    onChange={(e) => setTwitterUrl(e.target.value)} 
                    placeholder="https://twitter.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagramUrl">Instagram URL</Label>
                  <Input 
                    id="instagramUrl" 
                    value={instagramUrl} 
                    onChange={(e) => setInstagramUrl(e.target.value)} 
                    placeholder="https://instagram.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                  <Input 
                    id="linkedinUrl" 
                    value={linkedinUrl} 
                    onChange={(e) => setLinkedinUrl(e.target.value)} 
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feature Controls</CardTitle>
              <CardDescription>Enable or disable specific features across the platform</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Allow New Provider (Contractor) Registrations</Label>
                  <p className="text-xs text-muted-foreground">Toggle whether contractors can register on the platform</p>
                </div>
                <Switch 
                  checked={enableContractorRegistration} 
                  onCheckedChange={setEnableContractorRegistration}
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Enable User Ratings & Reviews</Label>
                  <p className="text-xs text-muted-foreground">Toggle visibility of contractor reviews and rating sections</p>
                </div>
                <Switch 
                  checked={enableUserReviews} 
                  onCheckedChange={setEnableUserReviews}
                />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4 flex justify-end">
              <Button onClick={handleSaveSiteConfig} disabled={isUpdating} className="gap-2">
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Customizations
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      {/* --- FAQ Dialog --- */}
      <Dialog open={faqModalOpen} onOpenChange={setFaqModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{faqEditIndex !== null ? 'Edit FAQ' : 'Add FAQ'}</DialogTitle>
            <DialogDescription>Specify the question and corresponding detailed answer</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="faqQuestion">Question</Label>
              <Input 
                id="faqQuestion" 
                value={faqQuestion} 
                onChange={(e) => setFaqQuestion(e.target.value)} 
                placeholder="e.g. How do I request a refund?"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="faqAnswer">Answer</Label>
              <Textarea 
                id="faqAnswer" 
                value={faqAnswer} 
                onChange={(e) => setFaqAnswer(e.target.value)} 
                placeholder="Explain the answer in detail..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFaqModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveFaqModal}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- Terms Dialog --- */}
      <Dialog open={termsModalOpen} onOpenChange={setTermsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{termsEditIndex !== null ? 'Edit Section' : 'Add Section'}</DialogTitle>
            <DialogDescription>Add a header title and content paragraph for Terms of Service</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="termsTitle">Section Title</Label>
              <Input 
                id="termsTitle" 
                value={termsTitle} 
                onChange={(e) => setTermsTitle(e.target.value)} 
                placeholder="e.g. 1. Acceptance of Terms"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="termsContent">Section Content</Label>
              <Textarea 
                id="termsContent" 
                value={termsContent} 
                onChange={(e) => setTermsContent(e.target.value)} 
                placeholder="Write description text..."
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTermsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveTermsModal}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- Privacy Dialog --- */}
      <Dialog open={privacyModalOpen} onOpenChange={setPrivacyModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{privacyEditIndex !== null ? 'Edit Section' : 'Add Section'}</DialogTitle>
            <DialogDescription>Add number indicator, header title and content for Privacy Policy</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2 col-span-1">
                <Label htmlFor="privacyNumber">Section Number</Label>
                <Input 
                  id="privacyNumber" 
                  value={privacyNumber} 
                  onChange={(e) => setPrivacyNumber(e.target.value)} 
                  placeholder="e.g. 1.0"
                />
              </div>
              <div className="space-y-2 col-span-3">
                <Label htmlFor="privacyTitle">Section Title</Label>
                <Input 
                  id="privacyTitle" 
                  value={privacyTitle} 
                  onChange={(e) => setPrivacyTitle(e.target.value)} 
                  placeholder="e.g. Information We Collect"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="privacyContent">Section Content</Label>
              <Textarea 
                id="privacyContent" 
                value={privacyContent} 
                onChange={(e) => setPrivacyContent(e.target.value)} 
                placeholder="Write policy description..."
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPrivacyModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSavePrivacyModal}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}