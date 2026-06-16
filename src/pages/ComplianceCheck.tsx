import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowDown, Globe, Shield, CheckCircle, AlertTriangle, Loader2, Plus, X, LayoutDashboard, ScanLine, FileSearch, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { buildScanRecord, saveScan } from '@/lib/scanHistory';
import { normalizeComplianceUrl, canAddUrl } from '@/lib/url';

const flowSteps = [
  { key: 'input', label: 'Website' },
  { key: 'location', label: 'Region' },
  { key: 'laws', label: 'Laws' },
  { key: 'confirm', label: 'Confirm' },
  { key: 'results', label: 'Report' },
] as const;

const stepGroup: Record<string, string> = {
  input: 'input',
  location: 'location',
  loading: 'location',
  laws: 'laws',
  confirm: 'confirm',
  scanning: 'confirm',
  results: 'results',
};

const StepIndicator = ({ current }: { current: string }) => {
  const activeGroup = stepGroup[current] ?? 'input';
  const activeIndex = flowSteps.findIndex((s) => s.key === activeGroup);
  return (
    <div className="max-w-2xl mx-auto mb-12">
      <div className="flex items-center justify-between">
        {flowSteps.map((step, i) => {
          const done = i < activeIndex;
          const active = i === activeIndex;
          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-2">
                <div
                  className={`flex items-center justify-center w-9 h-9 rounded-full border-2 text-sm font-semibold transition-all duration-500 ${
                    done
                      ? 'bg-cyber-teal border-cyber-teal text-cyber-navy'
                      : active
                      ? 'border-cyber-purple text-cyber-purple bg-cyber-purple/10 shadow-glow-purple'
                      : 'border-border text-muted-foreground'
                  }`}
                >
                  {done ? <CheckCircle className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block transition-colors ${active || done ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {step.label}
                </span>
              </div>
              {i < flowSteps.length - 1 && (
                <div className="flex-1 h-0.5 mx-2 rounded-full bg-border relative overflow-hidden">
                  <div
                    className="absolute inset-0 bg-gradient-to-r from-cyber-teal to-cyber-purple transition-transform duration-700 origin-left"
                    style={{ transform: `scaleX(${done ? 1 : 0})` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const gccRegions = [
  { id: 'saudi-arabia', name: 'Saudi Arabia' },
  { id: 'uae', name: 'United Arab Emirates (UAE)' },
  { id: 'kuwait', name: 'Kuwait' },
  { id: 'qatar', name: 'Qatar' },
  { id: 'oman', name: 'Oman' },
  { id: 'bahrain', name: 'Bahrain' }
];

const ComplianceCheck = () => {
  const [currentStep, setCurrentStep] = useState<'input' | 'location' | 'loading' | 'laws' | 'confirm' | 'scanning' | 'results'>('input');
  const [url, setUrl] = useState('');
  const [additionalUrls, setAdditionalUrls] = useState<string[]>([]);
  const [newUrl, setNewUrl] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [actualRegionId, setActualRegionId] = useState(''); // The real region ID from API
  const [customLocation, setCustomLocation] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [lawsData, setLawsData] = useState<any>(null);
  const [scanResults, setScanResults] = useState<any>(null);
  const [jobId, setJobId] = useState('');
  const { toast } = useToast();

  const handleUrlSubmit = () => {
    if (!url.trim()) {
      toast({ title: "Please enter a valid URL", variant: "destructive" });
      return;
    }
    
    // Clean the URL - strip any existing protocol and force https://
    const finalUrl = normalizeComplianceUrl(url);
    setUrl(finalUrl);
    
    
    setCurrentStep('location');
  };

  const handleLocationSelect = async (regionSelection: string) => {
    setSelectedRegion(regionSelection);
    setCurrentStep('loading');
    
    try {
      // Determine region name
      let regionName = '';
      if (regionSelection === 'custom') {
        regionName = customLocation;
      } else {
        regionName = gccRegions.find(r => r.id === regionSelection)?.name || regionSelection;
      }

      
      // Create or get existing region
      const regionResponse = await fetch('https://cyberai.techrealm.pk/regions/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: regionName })
      });
      
      
      
      if (!regionResponse.ok) {
        throw new Error(`Failed to create region: ${regionResponse.status}`);
      }
      
      const regionData = await regionResponse.json();
      
      
      // Store the actual region ID returned by the API
      setActualRegionId(regionData.region_id);
      
      // If region already exists, we might get laws in the response
      if (regionData.existing && regionData.laws) {
        
        setLawsData(regionData.laws);
        setCurrentStep('laws');
        return;
      }
      
      // Fetch laws for the region
      
      const lawsResponse = await fetch(`https://cyberai.techrealm.pk/regions/${regionData.region_id}/laws?newlaws=false`);
      
      if (!lawsResponse.ok) {
        throw new Error(`Failed to fetch laws: ${lawsResponse.status}`);
      }
      
      const laws = await lawsResponse.json();
      
      setLawsData(laws);
      setCurrentStep('laws');
      
    } catch (error) {
      console.error('Error in location selection:', error);
      toast({ 
        title: "Failed to load region", 
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive" 
      });
      setCurrentStep('location');
    }
  };

  const addUrl = () => {
    if (canAddUrl(newUrl, additionalUrls)) {
      setAdditionalUrls([...additionalUrls, newUrl]);
      setNewUrl('');
    }
  };

  const removeUrl = (urlToRemove: string) => {
    setAdditionalUrls(additionalUrls.filter(u => u !== urlToRemove));
  };

  const runScan = async () => {
    setCurrentStep('scanning');
    
    const allUrls = [url, ...additionalUrls];
    
    try {
      // Log the exact request being sent
      const requestUrl = `https://cyberai.techrealm.pk/region/${actualRegionId}/check_compliance`;
      const requestBody = { urls: allUrls };
      
      
      // Start compliance check using the actual region ID
      const response = await fetch(requestUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });
      
      
      if (!response.ok) {
        const errorText = await response.text();
        
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const jobData = await response.json();
      
      
      if (!jobData.job_id) {
        
        throw new Error('No job ID received from server');
      }
      
      setJobId(jobData.job_id);
      
      
      // Poll for results (bounded to avoid an infinite loop if the job never finishes)
      const MAX_POLL_ATTEMPTS = 100; // ~5 minutes at 3s intervals
      let attempts = 0;
      const pollForResults = async () => {
        attempts += 1;
        if (attempts > MAX_POLL_ATTEMPTS) {
          throw new Error('Scan timed out. Please try again in a few minutes.');
        }

        const statusResponse = await fetch(`https://cyberai.techrealm.pk/complaince_job/${jobData.job_id}`);


        if (!statusResponse.ok) {

          throw new Error(`Status check failed: ${statusResponse.status}`);
        }

        const status = await statusResponse.json();


        if (status.status === 'completed') {

          const reportResponse = await fetch(`https://cyberai.techrealm.pk/complaince_job/${jobData.job_id}/report`);

          if (!reportResponse.ok) {
            throw new Error(`Report fetch failed: ${reportResponse.status}`);
          }

          const results = await reportResponse.json();

          setScanResults(results);
          setCurrentStep('results');

          // Persist this completed scan so it appears in the Compliance Dashboard
          // (score, trend history, and exportable report).
          try {
            const regionName =
              selectedRegion === 'custom'
                ? customLocation
                : gccRegions.find(r => r.id === selectedRegion)?.name || selectedRegion;
            saveScan(
              buildScanRecord({
                regionName,
                regionId: actualRegionId,
                urls: allUrls,
                jobId: jobData.job_id,
                report: results,
              })
            );
          } catch (persistErr) {
            console.error('Failed to save scan to history:', persistErr);
          }
        } else if (status.status === 'failed') {
          throw new Error('Scan failed');
        } else {

          setTimeout(() => { pollForResults().catch(handlePollError); }, 3000);
        }
      };

      const handlePollError = (error: unknown) => {
        console.error('Scan error:', error);
        toast({
          title: "Scan failed",
          description: error instanceof Error ? error.message : 'Unknown error occurred',
          variant: "destructive"
        });
        setCurrentStep('confirm');
      };

      setTimeout(() => { pollForResults().catch(handlePollError); }, 3000);
    } catch (error) {
      console.error('Scan error:', error);
      toast({ 
        title: "Scan failed", 
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive" 
      });
      setCurrentStep('confirm');
    }
  };

  const restart = () => {
    setCurrentStep('input');
    setUrl('');
    setAdditionalUrls([]);
    setSelectedRegion('');
    setActualRegionId('');
    setCustomLocation('');
    setShowCustomInput(false);
    setLawsData(null);
    setScanResults(null);
  };

  return (
    <main className="relative min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <div className="pointer-events-none absolute inset-0 cyber-grid-bg opacity-40" />
      <div className="pointer-events-none absolute top-0 left-1/4 w-96 h-96 rounded-full bg-cyber-purple/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-cyber-teal/10 blur-[120px]" />
      <div className="relative container mx-auto px-4 py-8 pt-24">

        {currentStep !== 'input' && <StepIndicator current={currentStep} />}


        {/* Step 1: URL Input */}
        {currentStep === 'input' && (
          <div className="max-w-4xl mx-auto text-center">
            <div className="mb-8">
              <Badge variant="secondary" className="mb-4 text-lg px-6 py-2">
                Free Compliance Check
              </Badge>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 tracking-tight break-words">
                Check Your Website's <span className="text-gradient-cyber">Compliance</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
                Ensure your website meets regional compliance requirements. Get detailed analysis in minutes.
              </p>
            </div>

            {/* Arrow pointing to input */}
            <div className="relative mb-8">
              <ArrowDown className="h-16 w-16 text-primary mx-auto animate-bounce" />
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 text-primary font-semibold">
                Enter your website URL
              </div>
            </div>

            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 p-2 bg-card/80 backdrop-blur-sm rounded-2xl shadow-glow-soft border-2 border-primary/20 focus-within:border-cyber-purple/60 focus-within:shadow-glow-purple transition-all duration-300">
                <Input
                  placeholder="example.com or yourwebsite.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleUrlSubmit()}
                  className="text-lg h-14 border-0 bg-transparent focus-visible:ring-0 text-center min-w-0"
                />
                <Button
                  onClick={handleUrlSubmit}
                  variant="cyber"
                  size="lg"
                  className="h-14 px-8 font-semibold shrink-0"
                >
                  Start Check
                </Button>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {[
                { icon: Shield, title: 'Comprehensive Analysis', desc: "Deep scan of your website's compliance status" },
                { icon: Globe, title: 'Regional Laws', desc: "Tailored to your specific region's requirements" },
                { icon: CheckCircle, title: 'Instant Results', desc: 'Get your compliance report in minutes' },
              ].map((f, i) => (
                <Card key={i} className="glow-card text-center bg-card/60 backdrop-blur-sm animate-fade-up" style={{ animationDelay: `${i * 120}ms` }}>
                  <CardContent className="pt-6">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-cyber-purple/20 to-cyber-teal/20 flex items-center justify-center">
                      <f.icon className="h-7 w-7 text-cyber-teal" />
                    </div>
                    <h3 className="font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground">{f.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Location Selection */}
        {currentStep === 'location' && (
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-6">Select Your Region</h2>
            <p className="text-muted-foreground mb-8">Choose the region whose compliance laws apply to your website</p>
            
            <div className="space-y-4">
              {gccRegions.map((region) => (
                <Card 
                  key={region.id}
                  className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:border-primary/50"
                  onClick={() => handleLocationSelect(region.id)}
                >
                  <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Globe className="h-6 w-6 text-primary" />
                      <span className="font-medium text-lg">{region.name}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {/* Custom Location Input */}
              <Card className="border-dashed border-2 border-primary/30">
                <CardContent className="p-6">
                  {!showCustomInput ? (
                    <div 
                      className="cursor-pointer text-center"
                      onClick={() => setShowCustomInput(true)}
                    >
                      <div className="flex items-center justify-center gap-4">
                        <Globe className="h-6 w-6 text-muted-foreground" />
                        <span className="font-medium text-lg text-muted-foreground">
                          Other Location (Type to specify)
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Input
                        placeholder="Enter your location (e.g., United States, European Union)"
                        value={customLocation}
                        onChange={(e) => setCustomLocation(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && customLocation.trim()) {
                            handleLocationSelect('custom');
                          }
                        }}
                        className="text-center"
                        autoFocus
                      />
                      <div className="flex gap-2 justify-center">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setShowCustomInput(false);
                            setCustomLocation('');
                          }}
                        >
                          Cancel
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => customLocation.trim() && handleLocationSelect('custom')}
                          disabled={!customLocation.trim()}
                        >
                          Continue
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Step 3: Loading */}
        {currentStep === 'loading' && (
          <div className="max-w-2xl mx-auto text-center py-12">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 rounded-full border-2 border-cyber-purple/20" />
              <div className="absolute inset-0 rounded-full bg-cyber-purple/20 blur-xl animate-glow-pulse" />
              <Loader2 className="absolute inset-0 m-auto h-12 w-12 animate-spin text-cyber-teal" />
              <FileSearch className="absolute inset-0 m-auto h-5 w-5 text-cyber-purple" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Loading Compliance Laws</h2>
            <p className="text-muted-foreground mb-8">Fetching the latest regulatory requirements...</p>
            <div className="max-w-md mx-auto space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-4 rounded-full bg-muted/60 overflow-hidden relative" style={{ width: `${100 - i * 12}%` }}>
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-cyber-teal/20 to-transparent animate-[shimmer_1.5s_infinite]" style={{ animationDelay: `${i * 0.2}s` }} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Laws Preview */}
        {currentStep === 'laws' && lawsData && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold mb-4">Compliance Requirements</h2>
              <p className="text-muted-foreground">Here are the key laws your website will be checked against</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-6 w-6" />
                  {selectedRegion === 'custom' 
                    ? `${customLocation} Compliance Laws` 
                    : `${gccRegions.find(r => r.id === selectedRegion)?.name} Compliance Laws`
                  }
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  <pre className="whitespace-pre-wrap break-words text-sm bg-muted p-4 rounded-lg max-h-96 overflow-auto">
                    {lawsData.law_summary || 'No summary available for this region.'}
                  </pre>
                </div>
              </CardContent>
            </Card>

            <div className="text-center mt-8">
              <Button 
                onClick={() => setCurrentStep('confirm')}
                size="lg"
                className="px-8"
              >
                Continue to URL Confirmation
              </Button>
            </div>
          </div>
        )}

        {/* Step 5: URL Confirmation */}
        {currentStep === 'confirm' && (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold mb-4">Confirm Your URLs</h2>
              <p className="text-muted-foreground">Review and add additional URLs to scan</p>
            </div>


            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Primary URL</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                  <Globe className="h-5 w-5 text-primary shrink-0" />
                  <span className="font-medium break-all min-w-0">{url}</span>
                </div>
              </CardContent>
            </Card>

            {additionalUrls.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Additional URLs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {additionalUrls.map((additionalUrl, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                        <Globe className="h-5 w-5 text-primary shrink-0" />
                        <span className="font-medium flex-1 break-all min-w-0">{additionalUrl}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="shrink-0"
                          onClick={() => removeUrl(additionalUrl)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Add More URLs (Optional)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    placeholder="example.com"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && newUrl.trim()) {
                        // Clean the new URL
                        let cleanNewUrl = newUrl.trim();
                        if (cleanNewUrl.startsWith('https://')) {
                          cleanNewUrl = cleanNewUrl.replace('https://', '');
                        }
                        if (cleanNewUrl.startsWith('http://')) {
                          cleanNewUrl = cleanNewUrl.replace('http://', '');
                        }
                        const finalNewUrl = 'https://' + cleanNewUrl;
                        setAdditionalUrls([...additionalUrls, finalNewUrl]);
                        setNewUrl('');
                      }
                    }}
                  />
                  <Button 
                    onClick={() => {
                      if (newUrl.trim()) {
                        // Clean the new URL
                        let cleanNewUrl = newUrl.trim();
                        if (cleanNewUrl.startsWith('https://')) {
                          cleanNewUrl = cleanNewUrl.replace('https://', '');
                        }
                        if (cleanNewUrl.startsWith('http://')) {
                          cleanNewUrl = cleanNewUrl.replace('http://', '');
                        }
                        const finalNewUrl = 'https://' + cleanNewUrl;
                        setAdditionalUrls([...additionalUrls, finalNewUrl]);
                        setNewUrl('');
                      }
                    }} 
                    variant="outline"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button variant="outline" onClick={restart} className="w-full sm:w-auto">
                Start Over
              </Button>
              <Button onClick={runScan} size="lg" className="px-8 w-full sm:w-auto">
                Run Compliance Scan
              </Button>
            </div>
          </div>
        )}

        {/* Step 6: Scanning */}
        {currentStep === 'scanning' && (
          <div className="max-w-2xl mx-auto text-center py-8">
            <div className="relative w-40 h-40 mx-auto mb-8">
              <div className="absolute inset-0 rounded-2xl border-2 border-cyber-teal/30 overflow-hidden bg-card/40">
                <div className="absolute inset-x-0 h-16 bg-gradient-to-b from-cyber-teal/40 to-transparent animate-scan" />
                <ScanLine className="absolute inset-0 m-auto h-16 w-16 text-cyber-teal/60" strokeWidth={1} />
              </div>
              <div className="absolute -inset-2 rounded-2xl bg-cyber-teal/10 blur-xl animate-glow-pulse" />
            </div>
            <h2 className="text-3xl font-bold mb-4 flex items-center justify-center gap-2">
              <Sparkles className="w-6 h-6 text-cyber-teal" />
              Scanning Your Website
            </h2>
            <p className="text-muted-foreground mb-4">
              Analyzing <span className="text-cyber-teal font-semibold">{[url, ...additionalUrls].length}</span> URL(s) for compliance violations...
            </p>
            <div className="max-w-xs mx-auto mt-6 h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-cyber-purple to-cyber-teal animate-[shimmer_1.8s_ease-in-out_infinite]" />
            </div>
            <p className="text-sm text-muted-foreground mt-4">This may take a few minutes</p>
          </div>
        )}

        {/* Step 7: Results */}
        {currentStep === 'results' && scanResults && (() => {
          const allFindings = (scanResults.pages ?? []).flatMap((p: any) => p.findings ?? []);
          const passCount = allFindings.filter((f: any) => f.status === 'pass').length;
          const failCount = allFindings.length - passCount;
          const score = allFindings.length ? Math.round((passCount / allFindings.length) * 100) : 0;
          return (
          <div className="max-w-5xl mx-auto animate-fade-up">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold mb-4">Compliance <span className="text-gradient-cyber">Results</span></h2>
              <p className="text-muted-foreground">Detailed analysis of your website's compliance status</p>
            </div>

            {/* Summary bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <Card className="glow-card bg-card/60 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl font-bold text-gradient-cyber mb-1">{score}%</div>
                  <div className="text-sm text-muted-foreground">Compliance Score</div>
                </CardContent>
              </Card>
              <Card className="glow-card bg-card/60 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl font-bold text-green-500 mb-1 flex items-center justify-center gap-2">
                    <CheckCircle className="w-7 h-7" />{passCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Checks Passed</div>
                </CardContent>
              </Card>
              <Card className="glow-card bg-card/60 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl font-bold text-red-500 mb-1 flex items-center justify-center gap-2">
                    <AlertTriangle className="w-7 h-7" />{failCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Issues Found</div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              {scanResults.pages?.map((page: any, index: number) => (
                <Card key={index} className="bg-card/60 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5 text-cyber-teal shrink-0" />
                      <span className="break-all min-w-0">{page.url}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {page.findings?.map((finding: any, findingIndex: number) => (
                        <div key={findingIndex} className={`border rounded-lg p-4 transition-colors ${finding.status === 'pass' ? 'border-green-500/20 hover:border-green-500/40 bg-green-500/5' : 'border-red-500/20 hover:border-red-500/40 bg-red-500/5'}`}>
                          <div className="flex items-start gap-3 mb-2">
                            {finding.status === 'pass' ? (
                              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                            ) : (
                              <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold break-words">{finding.law}</h4>
                              <p className="text-sm text-muted-foreground mt-1 break-words">{finding.details}</p>
                              {finding.evidence_snippet && (
                                <div className="mt-2 p-2 bg-muted rounded text-xs break-words">
                                  <strong>Evidence:</strong> {finding.evidence_snippet}
                                </div>
                              )}
                            </div>
                            <Badge variant={finding.status === 'pass' ? 'default' : 'destructive'} className="shrink-0">
                              {(finding.status || 'unknown').toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-8 flex flex-wrap gap-4 justify-center">
              <Button onClick={restart} variant="cyber" size="lg">
                Check Another Website
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/dashboard">
                  <LayoutDashboard className="h-4 w-4 mr-2" />
                  View in Dashboard
                </Link>
              </Button>
            </div>
          </div>
          );
        })()}
      </div>
    </main>
  );
};

export default ComplianceCheck;