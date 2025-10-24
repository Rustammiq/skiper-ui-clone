'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Camera,
  CheckCircle,
  DollarSign,
  Download,
  FileText,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Type,
  Upload,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { advancedPDFGenerator } from '@/lib/pdf/advanced-pdf-generator';
import { speechRecognitionService } from '@/lib/speech/speech-recognition';
import { quoteEmailService } from '@/lib/email/quote-email-service';
import { whatsappService } from '@/lib/whatsapp/whatsapp-service';
import { quoteTemplateService } from '@/lib/templates/quote-templates';
import { customerDatabaseService } from '@/lib/database/customer-database';

interface GeneratedQuote {
  id: string;
  title: string;
  description: string;
  customer: {
    name: string;
    email?: string;
    phone?: string;
    company?: string;
  };
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    category: string;
    notes?: string;
  }>;
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  total: number;
  validUntil: string;
  terms: string[];
  notes?: string;
  generatedAt: string;
  confidence: number;
}

export default function QuoteGenerator() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioTranscript, setAudioTranscript] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
  });
  const [generatedQuote, setGeneratedQuote] = useState<GeneratedQuote | null>(null);
  const [activeTab, setActiveTab] = useState('input');
  const [recordingTime, setRecordingTime] = useState(0);
  const [availableTemplates, setAvailableTemplates] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check speech recognition support on component mount
  useEffect(() => {
    setSpeechSupported(speechRecognitionService.isSpeechRecognitionSupported());
  }, []);

  const startRecording = async() => {
    try {
      if (!speechRecognitionService.isSpeechRecognitionSupported()) {
        toast.error('Spraakherkenning wordt niet ondersteund in deze browser. Gebruik de tekst invoer als alternatief.', {
          duration: 5000,
          action: {
            label: 'Tekst invoer',
            onClick: () => {
              // Focus on the text input field
              const titleInput = document.querySelector('input[placeholder*="Project titel"]') as HTMLInputElement;
              if (titleInput) {titleInput.focus();}
            },
          },
        });
        return;
      }

      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      const transcript = await speechRecognitionService.startListening();
      setAudioTranscript(transcript);
      toast.success('Spraakopname verwerkt');
    } catch (error) {
      console.error('Error with speech recognition:', error);
      toast.error('Fout bij spraakherkenning. Probeer de tekst invoer als alternatief.');
    } finally {
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const stopRecording = () => {
    if (isRecording) {
      speechRecognitionService.stopListening();
      setIsRecording(false);

      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }

      toast.success('Opname gestopt');
    }
  };

  const processAudio = async(audioBlob: Blob) => {
    setIsProcessing(true);
    try {
      // In a real implementation, you would send the audio to a speech-to-text service
      // For now, we'll simulate the transcription
      const simulatedTranscript = 'Ik wil een website laten maken voor mijn bedrijf. Het moet responsive zijn, een contactformulier hebben, en geïntegreerd worden met mijn bestaande CRM systeem. Ook wil ik dat het SEO geoptimaliseerd is.';

      setAudioTranscript(simulatedTranscript);
      toast.success('Spraakopname verwerkt');
    } catch (error) {
      console.error('Error processing audio:', error);
      toast.error('Fout bij verwerken van spraakopname');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = event.target;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          setImages(prev => [...prev, result]);
        };
        reader.readAsDataURL(file);
      });
      toast.success(`${files.length} afbeelding(en) geüpload`);
    }
  };

  const generateQuote = async() => {
    if (!title && !audioTranscript && !description) {
      toast.error('Voer minimaal een titel, spraakopname of beschrijving in');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('/api/ai/quote-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_quote',
          title: title || undefined,
          description: description || undefined,
          audioTranscript: audioTranscript || undefined,
          images: images.length > 0 ? images : undefined,
          customerInfo: customerInfo.name ? customerInfo : undefined,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setGeneratedQuote(data.data);
        setActiveTab('preview');
        toast.success('Offerte gegenereerd!');
      } else {
        toast.error(data.error || 'Fout bij genereren van offerte');
      }
    } catch (error) {
      console.error('Error generating quote:', error);
      toast.error('Fout bij genereren van offerte');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('nl-NL');
  };

  const handleDownloadPDF = async() => {
    if (!generatedQuote) {return;}

    try {
      await advancedPDFGenerator.downloadPDF(generatedQuote, `offerte-${generatedQuote.id}.pdf`);
      toast.success('PDF gedownload!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Fout bij downloaden van PDF');
    }
  };

  const handleOpenPDF = async() => {
    if (!generatedQuote) {return;}

    try {
      await advancedPDFGenerator.openPDFInNewTab(generatedQuote);
      toast.success('PDF geopend in nieuw tabblad');
    } catch (error) {
      console.error('Error opening PDF:', error);
      toast.error('Fout bij openen van PDF');
    }
  };

  const handleSendEmail = async() => {
    if (!generatedQuote) {return;}

    try {
      const success = await quoteEmailService.sendQuoteEmail(generatedQuote);
      if (success) {
        toast.success('Email verzonden!');
      } else {
        toast.error('Fout bij verzenden van email');
      }
    } catch (error) {
      console.error('Error sending email:', error);
      toast.error('Fout bij verzenden van email');
    }
  };

  const handleSendWhatsApp = async() => {
    if (!generatedQuote) {return;}

    try {
      const success = await whatsappService.sendQuoteMessage(generatedQuote);
      if (success) {
        toast.success('WhatsApp bericht verzonden!');
      } else {
        toast.error('Fout bij verzenden van WhatsApp');
      }
    } catch (error) {
      console.error('Error sending WhatsApp:', error);
      toast.error('Fout bij verzenden van WhatsApp');
    }
  };

  // Load templates and customers on component mount
  useEffect(() => {
    const loadData = async() => {
      try {
        const templates = quoteTemplateService.getTemplates();
        const customers = await customerDatabaseService.getCustomers();

        setAvailableTemplates(templates);
        setCustomers(customers);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    if (generatedQuote && templateId) {
      const updatedQuote = quoteTemplateService.applyTemplateToQuote(generatedQuote, templateId);
      setGeneratedQuote(updatedQuote);
      toast.success('Template toegepast!');
    }
  };

  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomer(customerId);
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setCustomerInfo({
        name: customer.name,
        email: customer.email || '',
        phone: customer.phone || '',
        company: customer.company || '',
      });
      toast.success('Klant geselecteerd!');
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Brain className="h-8 w-8" />
          AI Offerte Generator
        </h1>
        <p className="text-muted-foreground mt-2">
          Maak professionele offertes met spraakherkenning, AI analyse en automatische prijsberekening
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="input">Input</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="export">Export</TabsTrigger>
        </TabsList>

        <TabsContent value="input" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Methods */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="h-5 w-5" />
                  Spraakherkenning
                </CardTitle>
                <CardDescription>
                  Spreek je wensen in voor automatische verwerking
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!speechSupported && (
                  <Alert className="border-orange-200 bg-orange-50">
                    <AlertDescription className="text-orange-800">
                      <strong>Spraakherkenning niet beschikbaar:</strong> Je browser ondersteunt geen spraakherkenning.
                      Gebruik de tekst invoer hieronder als alternatief.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex items-center gap-4">
                  <Button
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isProcessing || !speechSupported}
                    className={`w-full ${isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'} ${!speechSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isRecording ? (
                      <>
                        <MicOff className="h-4 w-4 mr-2" />
                        Stop Opname ({recordingTime}s)
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4 mr-2" />
                        {speechSupported ? 'Start Opname' : 'Niet beschikbaar'}
                      </>
                    )}
                  </Button>
                </div>

                {audioTranscript && (
                  <div className="p-3 bg-muted rounded-lg">
                    <Label className="text-sm font-medium">Transcript:</Label>
                    <p className="text-sm mt-1">{audioTranscript}</p>
                  </div>
                )}

                {isProcessing && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verwerken van spraakopname...
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Afbeeldingen
                </CardTitle>
                <CardDescription>
                  Upload foto's voor extra context en analyse
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  aria-label="Upload afbeeldingen"
                />

                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Afbeeldingen
                </Button>

                {images.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {images.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={image}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-20 object-cover rounded-lg"
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          className="absolute top-1 right-1 h-6 w-6 p-0"
                          onClick={() => setImages(prev => prev.filter((_, i) => i !== index))}
                        >
                          <XCircle className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Templates and Customer Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Templates & Klanten
              </CardTitle>
              <CardDescription>
                Selecteer een template en klant voor snellere offerte generatie
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="template-select">Offerte Template</Label>
                  <select
                    id="template-select"
                    value={selectedTemplate}
                    onChange={(e) => handleTemplateChange(e.target.value)}
                    className="w-full p-2 border rounded-md bg-background"
                    aria-label="Selecteer offerte template"
                  >
                    <option value="">Selecteer template...</option>
                    {availableTemplates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name} - {template.description}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="customer-select">Bestaande Klant</Label>
                  <select
                    id="customer-select"
                    value={selectedCustomer}
                    onChange={(e) => handleCustomerChange(e.target.value)}
                    className="w-full p-2 border rounded-md bg-background"
                    aria-label="Selecteer bestaande klant"
                  >
                    <option value="">Selecteer klant...</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name} {customer.company ? `(${customer.company})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Text Input */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Type className="h-5 w-5" />
                Tekst Input
              </CardTitle>
              <CardDescription>
                Voer handmatig titel en beschrijving in
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Titel</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Project titel..."
                  />
                </div>
                <div>
                  <Label htmlFor="customer-name">Klant Naam</Label>
                  <Input
                    id="customer-name"
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Klant naam..."
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Beschrijving</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Beschrijf het project in detail..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="klant@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Telefoon</Label>
                  <Input
                    id="phone"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+31 6 12345678"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Generate Button */}
          <Card>
            <CardContent className="pt-6">
              <Button
                onClick={generateQuote}
                disabled={isProcessing || (!title && !audioTranscript && !description)}
                className="w-full"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    AI Offerte Genereren...
                  </>
                ) : (
                  <>
                    <Brain className="h-5 w-5 mr-2" />
                    Genereer AI Offerte
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          {generatedQuote ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      {generatedQuote.title}
                    </CardTitle>
                    <CardDescription>
                      Offerte #{generatedQuote.id} • Gegenereerd op {formatDate(generatedQuote.generatedAt)}
                    </CardDescription>
                  </div>
                  <Badge variant={generatedQuote.confidence > 0.7 ? 'default' : 'secondary'}>
                    AI Confidence: {(generatedQuote.confidence * 100).toFixed(0)}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Customer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                  <div>
                    <h4 className="font-medium">Klant Informatie</h4>
                    <p className="text-sm text-muted-foreground">{generatedQuote.customer.name}</p>
                    {generatedQuote.customer.email && (
                      <p className="text-sm text-muted-foreground">{generatedQuote.customer.email}</p>
                    )}
                    {generatedQuote.customer.phone && (
                      <p className="text-sm text-muted-foreground">{generatedQuote.customer.phone}</p>
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium">Project Details</h4>
                    <p className="text-sm text-muted-foreground">{generatedQuote.description}</p>
                  </div>
                </div>

                {/* Quote Items */}
                <div>
                  <h4 className="font-medium mb-4">Offerte Items</h4>
                  <div className="space-y-3">
                    {generatedQuote.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">{item.description}</p>
                          {item.notes && (
                            <p className="text-sm text-muted-foreground">{item.notes}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{item.category}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {item.quantity} × {formatPrice(item.unitPrice)}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatPrice(item.totalPrice)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Totals */}
                <div className="border-t pt-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotaal:</span>
                      <span>{formatPrice(generatedQuote.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>BTW ({(generatedQuote.vatRate * 100).toFixed(0)}%):</span>
                      <span>{formatPrice(generatedQuote.vatAmount)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>Totaal:</span>
                      <span>{formatPrice(generatedQuote.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Terms */}
                <div>
                  <h4 className="font-medium mb-2">Voorwaarden</h4>
                  <ul className="text-sm space-y-1">
                    {generatedQuote.terms.map((term, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{term}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {generatedQuote.notes && (
                  <Alert>
                    <Brain className="h-4 w-4" />
                    <AlertDescription>
                      <strong>AI Notities:</strong> {generatedQuote.notes}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Geen offerte gegenereerd</h3>
                  <p className="text-muted-foreground">
                    Ga naar het Input tabblad om een offerte te genereren
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="export" className="space-y-6">
          {generatedQuote ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Download className="h-5 w-5" />
                    PDF Export
                  </CardTitle>
                  <CardDescription>
                    Download de offerte als PDF
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button onClick={handleDownloadPDF} className="w-full">
                    <FileText className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={handleOpenPDF} variant="outline" className="w-full">
                    <FileText className="h-4 w-4 mr-2" />
                    Bekijk PDF
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    Verzenden
                  </CardTitle>
                  <CardDescription>
                    Stuur de offerte via email of WhatsApp
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button onClick={handleSendEmail} className="w-full">
                    <Send className="h-4 w-4 mr-2" />
                    Verstuur via Email
                  </Button>
                  <Button onClick={handleSendWhatsApp} variant="outline" className="w-full">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Verstuur via WhatsApp
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Download className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Geen offerte om te exporteren</h3>
                  <p className="text-muted-foreground">
                    Genereer eerst een offerte om deze te kunnen exporteren
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
