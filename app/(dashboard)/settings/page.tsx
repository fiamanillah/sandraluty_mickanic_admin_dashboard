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
  Loader2 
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

import { 
  useGetAllCmsQuery, 
  useUpdateCmsByKeyMutation 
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

  const cmsData = cmsRes?.data || {};

  // Tab states
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [showPromoBanner, setShowPromoBanner] = useState(false);
  const [promoBannerText, setPromoBannerText] = useState('');
  const [promoBannerLink, setPromoBannerLink] = useState('');

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [termsSections, setTermsSections] = useState<TermsSection[]>([]);
  const [privacySections, setPrivacySections] = useState<PrivacySection[]>([]);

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
      setShowPromoBanner(!!home.showPromoBanner);
      setPromoBannerText(home.promoBannerText || '');
      setPromoBannerLink(home.promoBannerLink || '');

      setFaqs(cmsRes.data.faqs || []);
      setTermsSections(cmsRes.data.terms?.sections || []);
      setPrivacySections(cmsRes.data.privacy?.sections || []);
    }
  }, [cmsRes]);

  // Handlers
  const handleSaveHomepage = async () => {
    try {
      const payload = {
        heroTitle,
        heroSubtitle,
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
        <TabsList className="grid grid-cols-4 max-w-2xl border-b rounded-none bg-transparent h-10 p-0 mb-6">
          <TabsTrigger 
            value="homepage" 
            className="rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-medium data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
          >
            <Home className="h-4 w-4 mr-2" />
            Homepage & Banner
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
            </CardContent>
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