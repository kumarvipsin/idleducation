'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Crop,
  Download,
  Edit,
  FileText,
  Loader2,
  Plus,
  Printer,
  Search,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CLEAN_INPUT_CLASS,
  CLEAN_SELECT_CONTENT_CLASS,
  CLEAN_SELECT_ITEM_CLASS,
  CLEAN_SELECT_TRIGGER_CLASS,
  CleanMobileInput,
  toTitleCase,
} from '@/components/clean-form-card';
import {
  ADMISSION_BOARD_OPTIONS,
  ADMISSION_MEDIUM_OPTIONS,
  ADMISSION_MODE_OPTIONS,
  ADMISSION_SESSION_OPTIONS,
  INDIAN_STATES,
  getCitiesForState,
} from '@/lib/india-locations';
import { PhotoCropModal } from '@/components/admission/photo-crop-modal';
import {
  SANDBOX_BRANCHES,
  SANDBOX_FEE_BRANCHES,
  addMonthsIsoDate,
  admitStudentAndConnectAll,
  compressSandboxStudentPhoto,
  formatDateShort,
  formatSandboxSlotTiming,
  getOrderedSandboxBatchSubjects,
  getTodayIsoDate,
  previewNextUniqueId,
  sortSandboxSubjectsCanonical,
  type SandboxAdditionalSubject,
  type SandboxErpState,
  type SandboxFeeType,
} from '@/lib/sandbox-erp-store';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { getAdmissionsForErpImportAction } from '@/app/actions/course-checkout';
import { normalizeBranchId } from '@/lib/branch-utils';

const ADMISSION_STEPS = [
  { id: 1, title: 'Student Info' },
  { id: 2, title: 'Contact & Fees' },
  { id: 3, title: 'Form Review' },
] as const;

const WRAPPED_UNDERLINE_BOX_CLS =
  'relative flex items-center h-[40px] w-full border-b border-slate-200 dark:border-slate-700/85 hover:border-slate-300 focus-within:border-[#2864E8] focus-within:shadow-[0_1.5px_0_0_#2864E8] transition-[border-color,box-shadow] duration-150';
const WRAPPED_UNDERLINE_INNER_INPUT_CLS =
  'h-full w-full border-0 !bg-transparent rounded-none px-0 text-[13.5px] font-medium text-[#0B1F4B] dark:text-slate-100 placeholder:text-[#7A8CA8] placeholder:font-normal focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 ring-0 shadow-none flex items-center leading-none';

function formatAutoDashDigits(digits: string, isDeleting: boolean): string {
  if (!digits) return '';
  if (digits.length <= 2) {
    return digits.length === 2 && !isDeleting ? `${digits}-` : digits;
  }
  if (digits.length <= 4) {
    const mm = digits.slice(2);
    return digits.length === 4 && !isDeleting
      ? `${digits.slice(0, 2)}-${mm}-`
      : `${digits.slice(0, 2)}-${mm}`;
  }
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4, 8)}`;
}

function isoToDdMmYyyy(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
}

function parseDdMmYyyyToIso(val: string): string | null {
  const match = (val || '').trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return null;
  const dd = Number(match[1]);
  const mm = Number(match[2]);
  const yyyy = Number(match[3]);
  if (dd < 1 || dd > 31 || mm < 1 || mm > 12 || yyyy < 1950 || yyyy > 2099) return null;
  const dt = new Date(yyyy, mm - 1, dd);
  if (dt.getFullYear() !== yyyy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) return null;
  return `${yyyy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}

function isAtLeastThreeYearsOld(isoDob: string): boolean {
  const dt = new Date(isoDob);
  if (Number.isNaN(dt.getTime())) return false;
  const today = new Date();
  const minCutoff = new Date(today.getFullYear() - 3, today.getMonth(), today.getDate());
  return dt <= minCutoff;
}

function ReviewDetailItem({
  label,
  value,
  className,
}: {
  label: string;
  value?: string | null;
  className?: string;
}) {
  return (
    <div className={cn('space-y-0.5 min-w-0', className)}>
      <span className="text-[10px] font-normal text-[#737373] dark:text-slate-400 block leading-[1.35]">
        {label}
      </span>
      <span className="text-[12px] font-medium text-[#171717] dark:text-slate-100 block leading-[1.45] break-words">
        {value && value.trim() ? value : '—'}
      </span>
    </div>
  );
}

export function SandboxManualAdmissionForm({
  state,
  onAdmitted,
}: {
  state: SandboxErpState;
  onAdmitted: (studentUniqueId: string) => void;
}) {
  const { toast } = useToast();
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Step 1 — Identity, Parents, Class/Batch Placement & Board/Medium
  const [admissionSession, setAdmissionSession] = useState<string>('2026-2027');
  const [mode, setMode] = useState<string>('Offline Classroom');
  const [admissionBranchId, setAdmissionBranchId] = useState('');
  const [admissionClassId, setAdmissionClassId] = useState('');
  const [batchId, setBatchId] = useState('');

  const [studentName, setStudentName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [fatherOccupation, setFatherOccupation] = useState('');
  const [motherName, setMotherName] = useState('');
  const [motherOccupation, setMotherOccupation] = useState('');
  const [dobInput, setDobInput] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | ''>('');
  const [aadharNumber, setAadharNumber] = useState('');
  const [apaarId, setApaarId] = useState('');
  const [board, setBoard] = useState('');
  const [otherBoard, setOtherBoard] = useState('');
  const [medium, setMedium] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');

  // Step 2 — Contacts, Photo Cropper, Residential Location, Education & ERP Fees
  const [fatherPhone, setFatherPhone] = useState('');
  const [motherPhone, setMotherPhone] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [stateName, setStateName] = useState('');
  const [city, setCity] = useState('');
  const [customCity, setCustomCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [previousSchool, setPreviousSchool] = useState('');
  const [previousPercentage, setPreviousPercentage] = useState('');
  const [scholarshipTest, setScholarshipTest] = useState('');

  // ERP Schedule & Fee Controls
  const [joiningDateInput, setJoiningDateInput] = useState(() => isoToDdMmYyyy(getTodayIsoDate()));
  const [dueDayOfMonth, setDueDayOfMonth] = useState(10);
  const [feeType, setFeeType] = useState<SandboxFeeType>('monthly');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [enrolledSubjects, setEnrolledSubjects] = useState<string[]>([]);
  const [additionalSubjects, setAdditionalSubjects] = useState<SandboxAdditionalSubject[]>([]);
  const [newAddlSubName, setNewAddlSubName] = useState('');
  const [newAddlSubFee, setNewAddlSubFee] = useState('');

  // Photo Cropper & Compressed DataUrl
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [activeCropImage, setActiveCropImage] = useState<string | null>(null);
  const [isCropOpen, setIsCropOpen] = useState(false);

  // Step 3 — Declaration & Printable Preview Modal
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Import Website Classroom Admissions Picker
  const [isWebImportOpen, setIsWebImportOpen] = useState(false);
  const [webImportLoading, setWebImportLoading] = useState(false);
  const [webImportItems, setWebImportItems] = useState<any[]>([]);
  const [webImportSearch, setWebImportSearch] = useState('');

  const handleOpenWebImport = async () => {
    setIsWebImportOpen(true);
    setWebImportLoading(true);
    const res = await getAdmissionsForErpImportAction();
    if (res.success && Array.isArray(res.data)) {
      setWebImportItems(res.data);
    }
    setWebImportLoading(false);
  };

  const handleApplyWebsiteAdmission = (item: any) => {
    setStudentName(toTitleCase(String(item.studentName || '')));
    setFatherName(toTitleCase(String(item.fatherName || '')));
    setFatherOccupation(toTitleCase(String(item.fatherOccupation || '')));
    setMotherName(toTitleCase(String(item.motherName || '')));
    setMotherOccupation(toTitleCase(String(item.motherOccupation || '')));

    const formattedDob = /^\d{4}-\d{2}-\d{2}$/.test(String(item.dob || ''))
      ? isoToDdMmYyyy(item.dob)
      : String(item.dob || '');
    setDobInput(formattedDob);

    const gLower = String(item.gender || '').toLowerCase();
    setGender(gLower === 'female' ? 'Female' : gLower === 'other' ? 'Other' : 'Male');

    setAadharNumber(String(item.aadharNumber || '').replace(/\D/g, '').slice(0, 12));
    setApaarId(String(item.apaarId || '').toUpperCase());
    setBoard(item.board === 'CBSE' || item.board === 'STATE BOARD' ? item.board : item.board ? 'OTHER' : '');
    if (item.board && item.board !== 'CBSE' && item.board !== 'STATE BOARD') {
      setOtherBoard(item.board);
    }
    setMedium(item.medium || 'English');
    if (item.bloodGroup) setBloodGroup(item.bloodGroup);

    setFatherPhone(String(item.fatherPhone || '').replace(/\D/g, '').slice(-10));
    setMotherPhone(String(item.motherPhone || '').replace(/\D/g, '').slice(-10));
    setPhone(String(item.studentPhone || '').replace(/\D/g, '').slice(-10));
    setEmergencyContact(String(item.emergencyContact || item.fatherPhone || '').replace(/\D/g, '').slice(-10));
    setEmail(String(item.email || '').toLowerCase());
    setAddress(toTitleCase(String(item.address || '')));

    const matchedState = INDIAN_STATES.find(
      (s) => s.toLowerCase() === String(item.state || '').trim().toLowerCase()
    );
    if (matchedState) {
      setStateName(matchedState);
      const cities = getCitiesForState(matchedState);
      const matchedCity = cities.find(
        (c) => c.toLowerCase() === String(item.city || '').trim().toLowerCase()
      );
      if (matchedCity) {
        setCity(matchedCity);
      } else if (item.city) {
        setCity('Other');
        setCustomCity(toTitleCase(String(item.city)));
      }
    }
    setPincode(String(item.pincode || '').replace(/\D/g, '').slice(0, 6));
    setPreviousSchool(toTitleCase(String(item.previousSchool || '')));
    setPreviousPercentage(String(item.previousPercentage || ''));
    setScholarshipTest(item.scholarshipCode || '');
    if (item.studentPhotoUrl && String(item.studentPhotoUrl).startsWith('data:image/')) {
      setPhotoDataUrl(item.studentPhotoUrl);
    }

    const targetBranchId = normalizeBranchId(item.branchId || item.branch) || 'budh-vihar';
    const matchedBranch = SANDBOX_FEE_BRANCHES.find((b) => b.id === targetBranchId);
    if (matchedBranch) {
      setAdmissionBranchId(matchedBranch.id);
      const classPrefix = String(item.classApplied || '').split(/[—–-]/)[0].trim().toLowerCase();
      const matchedCls = state.classes.find(
        (c) =>
          c.branchId === matchedBranch.id &&
          (c.name.toLowerCase() === classPrefix || c.name.toLowerCase().includes(classPrefix))
      );
      if (matchedCls) {
        setAdmissionClassId(matchedCls.id);
        const matchedBatch = state.batches.find((b) => b.classId === matchedCls.id);
        if (matchedBatch) setBatchId(matchedBatch.id);
      } else {
        setAdmissionClassId('');
        setBatchId('');
      }
    }

    setIsWebImportOpen(false);
    setCurrentStep(1);
    toast({
      title: `Loaded ${item.studentName}`,
      description: 'Review Branch/Class/Batch & Fee details, then submit to sync ID Card, Test Fees & Attendance.',
    });
  };

  const toggleEnrolledSubject = (sub: string) => {
    setEnrolledSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const handleAddAdditionalSubject = () => {
    const clean = newAddlSubName.trim();
    if (!clean) return;
    setAdditionalSubjects((prev) => [
      ...prev,
      {
        id: `addl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: clean,
        fee: Math.max(0, Number(newAddlSubFee) || 0),
        addedMonth: joiningDateIso.slice(0, 7),
        status: 'active',
        addedAt: new Date().toISOString(),
      },
    ]);
    setNewAddlSubName('');
    setNewAddlSubFee('');
  };

  const branchSortedOptions = useMemo(
    () => [...SANDBOX_FEE_BRANCHES].sort((a, b) => a.displayName.localeCompare(b.displayName)),
    []
  );

  const classesForSelectedBranch = useMemo(
    () => (admissionBranchId ? state.classes.filter((c) => c.branchId === admissionBranchId) : []),
    [state.classes, admissionBranchId]
  );

  const batchesForSelectedClass = useMemo(
    () =>
      admissionClassId
        ? state.batches
            .filter((b) => b.classId === admissionClassId)
            .sort((a, b) => {
              const ordA = a.order !== undefined && a.order !== '' ? Number(a.order) : 999999;
              const ordB = b.order !== undefined && b.order !== '' ? Number(b.order) : 999999;
              if (ordA !== ordB) return ordA - ordB;
              return a.name.localeCompare(b.name, undefined, { numeric: true });
            })
        : [],
    [state.batches, admissionClassId]
  );

  const selectedBatch = useMemo(
    () => (batchId ? state.batches.find((b) => b.id === batchId) : undefined),
    [state.batches, batchId]
  );

  useEffect(() => {
    if (!selectedBatch) {
      setEnrolledSubjects([]);
      setDiscountAmount(0);
      return;
    }
    setEnrolledSubjects(getOrderedSandboxBatchSubjects(selectedBatch));
    setDiscountAmount(
      Math.min(
        selectedBatch.monthlyFee || 0,
        Math.round(((selectedBatch.monthlyFee || 0) * discountPercent) / 100)
      )
    );
  }, [selectedBatch?.id]);

  const selectedBatchClass = useMemo(
    () =>
      admissionClassId
        ? state.classes.find((c) => c.id === admissionClassId)
        : selectedBatch
          ? state.classes.find((c) => c.id === selectedBatch.classId)
          : undefined,
    [state.classes, admissionClassId, selectedBatch]
  );

  const selectedBranchDisplayName = useMemo(() => {
    const bId = admissionBranchId || selectedBatchClass?.branchId;
    if (!bId) return '';
    return SANDBOX_BRANCHES.find((b) => b.id === bId)?.displayName || bId;
  }, [admissionBranchId, selectedBatchClass]);

  const availableCities = useMemo(
    () => (stateName ? getCitiesForState(stateName) : []),
    [stateName]
  );

  const nextUniqueId = useMemo(() => previewNextUniqueId(state), [state]);
  const joiningDateIso = useMemo(
    () => parseDdMmYyyyToIso(joiningDateInput) || getTodayIsoDate(),
    [joiningDateInput]
  );
  const validTillPreview = useMemo(() => addMonthsIsoDate(joiningDateIso, 12), [joiningDateIso]);

  const addlMonthlyFeeTotal = useMemo(
    () => additionalSubjects.reduce((s, x) => s + Math.max(0, Number(x.fee) || 0), 0),
    [additionalSubjects]
  );
  const netMonthlyPreview = useMemo(() => {
    if (!selectedBatch) return 0;
    const base = selectedBatch.monthlyFee || 0;
    return Math.max(0, base - discountAmount) + addlMonthlyFeeTotal;
  }, [selectedBatch, discountAmount, addlMonthlyFeeTotal]);
  const netYearlyPreview = useMemo(() => {
    if (!selectedBatch) return 0;
    const stdYr = selectedBatch.courseFee || (selectedBatch.monthlyFee || 0) * 12;
    return Math.max(0, stdYr - discountAmount * 12) + addlMonthlyFeeTotal * 12;
  }, [selectedBatch, discountAmount, addlMonthlyFeeTotal]);

  const resolvedBoard =
    board === 'OTHER' && otherBoard.trim() ? otherBoard.trim() : board;
  const resolvedCity =
    city === 'Other' && customCity.trim() ? customCity.trim() : city;

  const handleDateDigitsInput = (
    raw: string,
    prevVal: string,
    setter: (val: string) => void
  ) => {
    const isDeleting = raw.length < prevVal.length;
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    setter(formatAutoDashDigits(digits, isDeleting));
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({
        variant: 'destructive',
        title: 'File Too Large',
        description: 'Please upload a photo under 10 MB.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setActiveCropImage(reader.result);
        setIsCropOpen(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const validateStep1 = (): boolean => {
    if (!admissionBranchId || !admissionClassId || !selectedBatch) {
      toast({
        variant: 'destructive',
        title: 'Branch, Class & Batch Required',
        description: 'Please select Branch, Class, and Batch separately.',
      });
      return false;
    }
    if (!studentName.trim() || studentName.trim().length < 2) {
      toast({
        variant: 'destructive',
        title: 'Student Full Name Required',
        description: 'Enter student full name (at least 2 letters).',
      });
      return false;
    }
    if (!fatherName.trim() || fatherName.trim().length < 2) {
      toast({
        variant: 'destructive',
        title: 'Father Name Required',
        description: 'Please enter Father Name.',
      });
      return false;
    }
    const dobIso = parseDdMmYyyyToIso(dobInput);
    if (!dobIso) {
      toast({
        variant: 'destructive',
        title: 'Valid Date of Birth Required',
        description: 'Enter Date of Birth in DD-MM-YYYY format (e.g. 15-08-2011).',
      });
      return false;
    }
    if (!isAtLeastThreeYearsOld(dobIso)) {
      toast({
        variant: 'destructive',
        title: 'Invalid Date of Birth',
        description: 'Student must be at least 3 years old.',
      });
      return false;
    }
    if (!gender) {
      toast({
        variant: 'destructive',
        title: 'Gender Required',
        description: 'Please select student gender.',
      });
      return false;
    }
    if (aadharNumber && !/^\d{12}$/.test(aadharNumber)) {
      toast({
        variant: 'destructive',
        title: 'Invalid Aadhar Number',
        description: 'Aadhar number must be exactly 12 digits.',
      });
      return false;
    }
    if (apaarId && !/^[A-Za-z0-9-]{6,20}$/.test(apaarId)) {
      toast({
        variant: 'destructive',
        title: 'Invalid APAAR ID',
        description: 'Enter a valid alphanumeric APAAR ID (6–20 characters).',
      });
      return false;
    }
    if (!board) {
      toast({
        variant: 'destructive',
        title: 'Board Required',
        description: 'Please select student Board (CBSE, STATE, or OTHER).',
      });
      return false;
    }
    if (board === 'OTHER' && otherBoard.trim().length < 2) {
      toast({
        variant: 'destructive',
        title: 'Board Name Required',
        description: 'Please specify the Board name.',
      });
      return false;
    }
    if (!medium) {
      toast({
        variant: 'destructive',
        title: 'Medium Required',
        description: 'Please select Medium (English or Hindi).',
      });
      return false;
    }
    if (!parseDdMmYyyyToIso(joiningDateInput)) {
      toast({
        variant: 'destructive',
        title: 'Valid Joining Date Required',
        description: 'Enter Joining Date in DD-MM-YYYY format.',
      });
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    if (fatherPhone.replace(/\D/g, '').length !== 10) {
      toast({
        variant: 'destructive',
        title: 'Father Contact Required',
        description: 'Please enter a valid 10-digit Father Contact number.',
      });
      return false;
    }
    if (motherPhone && motherPhone.replace(/\D/g, '').length !== 10) {
      toast({
        variant: 'destructive',
        title: 'Invalid Mother Contact',
        description: 'Mother Contact must be 10 digits if entered.',
      });
      return false;
    }
    if (phone && phone.replace(/\D/g, '').length !== 10) {
      toast({
        variant: 'destructive',
        title: 'Invalid Student Contact',
        description: 'Student Contact must be 10 digits if entered.',
      });
      return false;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast({
        variant: 'destructive',
        title: 'Invalid Email',
        description: 'Please enter a valid email address.',
      });
      return false;
    }
    if (address.trim().length < 5) {
      toast({
        variant: 'destructive',
        title: 'Full Residential Address Required',
        description: 'Please enter complete residential address (at least 5 characters).',
      });
      return false;
    }
    if (!stateName) {
      toast({
        variant: 'destructive',
        title: 'State Required',
        description: 'Please select State.',
      });
      return false;
    }
    if (!city) {
      toast({
        variant: 'destructive',
        title: 'City Required',
        description: 'Please select City.',
      });
      return false;
    }
    if (city === 'Other' && customCity.trim().length < 2) {
      toast({
        variant: 'destructive',
        title: 'City Name Required',
        description: 'Please enter your City / Town name.',
      });
      return false;
    }
    return true;
  };

  const handleStepClick = (targetStep: 1 | 2 | 3) => {
    if (targetStep === currentStep) return;
    if (targetStep < currentStep) {
      setCurrentStep(targetStep);
      return;
    }
    if (currentStep === 1 && !validateStep1()) return;
    if (targetStep === 3 && !validateStep2()) return;
    setCurrentStep(targetStep);
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!validateStep1()) return;
      setCurrentStep(2);
      return;
    }
    if (currentStep === 2) {
      if (!validateStep2()) return;
      setCurrentStep(3);
    }
  };

  const resetAllFields = () => {
    setCurrentStep(1);
    setAdmissionSession('2026-2027');
    setMode('Offline Classroom');
    setAdmissionBranchId('');
    setAdmissionClassId('');
    setBatchId('');
    setStudentName('');
    setFatherName('');
    setFatherOccupation('');
    setMotherName('');
    setMotherOccupation('');
    setDobInput('');
    setGender('');
    setAadharNumber('');
    setApaarId('');
    setBoard('');
    setOtherBoard('');
    setMedium('');
    setBloodGroup('O+');
    setFatherPhone('');
    setMotherPhone('');
    setPhone('');
    setEmergencyContact('');
    setEmail('');
    setAddress('');
    setStateName('');
    setCity('');
    setCustomCity('');
    setPincode('');
    setPreviousSchool('');
    setPreviousPercentage('');
    setScholarshipTest('');
    setJoiningDateInput(isoToDdMmYyyy(getTodayIsoDate()));
    setDueDayOfMonth(10);
    setFeeType('monthly');
    setDiscountPercent(0);
    setDiscountAmount(0);
    setEnrolledSubjects([]);
    setAdditionalSubjects([]);
    setNewAddlSubName('');
    setNewAddlSubFee('');
    setPhotoDataUrl(null);
    setActiveCropImage(null);
    setAcceptedTerms(false);
    setIsPreviewOpen(false);
  };

  const handleCompleteAdmission = () => {
    if (!validateStep1() || !validateStep2() || !selectedBatch || !gender) return;
    if (!acceptedTerms) {
      toast({
        variant: 'destructive',
        title: 'Declaration Required',
        description: 'Please confirm the declaration & terms checkbox before submitting.',
      });
      return;
    }

    const dobIso = parseDdMmYyyyToIso(dobInput) || '2011-01-01';
    const stdYearly = selectedBatch.courseFee || (selectedBatch.monthlyFee || 0) * 12;

    const result = admitStudentAndConnectAll({
      studentName,
      fatherName,
      motherName,
      dob: dobIso,
      gender,
      bloodGroup: bloodGroup || 'O+',
      phone: phone || fatherPhone,
      fatherPhone,
      address,
      photoDataUrl,
      batchId: selectedBatch.id,
      joiningDate: joiningDateIso,
      dueDayOfMonth,
      feeType,
      yearlyCourseMonths: 12,
      yearlyStandardFee: stdYearly,
      totalYearlyFee: Math.max(0, stdYearly - discountAmount * 12),
      discountPercent,
      discountAmount,
      subjects: sortSandboxSubjectsCanonical(enrolledSubjects),
      additionalSubjects,
      admissionSession,
      mode,
      fatherOccupation,
      motherOccupation,
      motherPhone,
      aadharNumber,
      apaarId,
      board: resolvedBoard,
      medium,
      email,
      stateName,
      city: resolvedCity,
      pincode,
      emergencyContact,
      previousSchool,
      previousPercentage,
      scholarshipTest,
    });

    if (!result) return;
    onAdmitted(result.admission.studentUniqueId);
    resetAllFields();

    toast({
      title: `Admission Complete • ${result.admission.studentUniqueId}`,
      description: `${result.admission.studentName} synced across ID Card, Fee System, Attendance & Student Directory.`,
    });
  };

  return (
    <>
      <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
        <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                COMPLETE ADMISSION ({state.admissions.length})
              </CardTitle>
              <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                Admission Form {admissionSession || '2026-2027'} — enroll student in 3 steps with automatic ID Card, Fee System &amp; Attendance sync.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenWebImport}
                className="h-8 text-xs font-semibold border-[#2864E8]/35 text-[#2864E8] hover:bg-[#EEF4FF] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                <span>Import Website Student</span>
              </Button>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <span>NEXT ID:</span>
                <span className="font-mono font-bold text-[#2864E8]">{nextUniqueId}</span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT 7 COLS: Actual 3-Step Admission Form Architecture with ERP Unique IDL ID */}
        <div className="lg:col-span-7">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (currentStep < 3) handleNextStep();
              else handleCompleteAdmission();
            }}
            autoComplete="off"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-[#E6ECF4] dark:border-slate-800/85 overflow-hidden"
          >
            {/* 3-Step Progress Stepper */}
            <div className="px-4 sm:px-7 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/45">
              <div className="max-w-[330px] sm:max-w-[390px] mx-auto flex items-center justify-between relative">
                <div className="absolute left-7 right-7 sm:left-9 sm:right-9 top-[12px] sm:top-[13px] h-[1.5px] bg-slate-200/80 dark:bg-slate-800 -translate-y-1/2 z-0 overflow-hidden">
                  <div
                    className="h-full bg-[#2864E8] transition-all duration-300"
                    style={{
                      width: `${((currentStep - 1) / (ADMISSION_STEPS.length - 1)) * 100}%`,
                    }}
                  />
                </div>

                {ADMISSION_STEPS.map((s) => {
                  const isStepActive = currentStep === s.id;
                  const isCompleted = currentStep > s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleStepClick(s.id)}
                      className="flex flex-col items-center relative z-10 group cursor-pointer focus:outline-none min-w-[68px]"
                    >
                      <div
                        className={cn(
                          'w-[24px] h-[24px] sm:w-[26px] sm:h-[26px] rounded-full flex items-center justify-center font-bold text-[10.5px] sm:text-[11px] transition-all duration-200',
                          isStepActive
                            ? 'bg-[#2864E8] text-white shadow-[0_2px_8px_rgba(40,100,232,0.3)]'
                            : isCompleted
                              ? 'bg-[#EBF2FF] border border-[#2864E8]/35 text-[#2864E8]'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 group-hover:border-[#2864E8]/50'
                        )}
                      >
                        {isCompleted ? <Check className="w-3 h-3 stroke-[2.5]" /> : <span>{s.id}</span>}
                      </div>
                      <span
                        className={cn(
                          'text-[11px] sm:text-[11.5px] mt-1 leading-tight transition-colors',
                          isStepActive
                            ? 'text-[#2864E8] font-semibold'
                            : isCompleted
                              ? 'text-slate-700 dark:text-slate-300 font-medium'
                              : 'text-slate-400 font-normal'
                        )}
                      >
                        {s.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step Body */}
            <div className="px-5 sm:px-7 pt-4 pb-5 space-y-3.5 text-left">
              {currentStep === 1 && (
                <>
                  {/* Row 1: Current Live ERP IDL ID & Academic Session */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="flex items-center h-[40px] border-b border-slate-200/90 dark:border-slate-700/80">
                      <span className="text-[12px] font-semibold text-slate-500 mr-2 shrink-0 select-none">
                        ID:
                      </span>
                      <span className="text-[13.5px] font-bold text-[#2864E8] font-mono tracking-tight select-all">
                        {nextUniqueId}
                      </span>
                    </div>

                    <Select value={admissionSession} onValueChange={setAdmissionSession}>
                      <SelectTrigger className={CLEAN_SELECT_TRIGGER_CLASS}>
                        <SelectValue placeholder="Academic Session *" />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {ADMISSION_SESSION_OPTIONS.map((opt) => (
                          <SelectItem
                            key={opt.value}
                            value={opt.value}
                            className={CLEAN_SELECT_ITEM_CLASS}
                          >
                            Session: {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Row 2: Preferred Branch * (Clean ERP Names) & Mode * */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Select
                      value={admissionBranchId}
                      onValueChange={(val) => {
                        setAdmissionBranchId(val);
                        setAdmissionClassId('');
                        setBatchId('');
                      }}
                    >
                      <SelectTrigger className={CLEAN_SELECT_TRIGGER_CLASS}>
                        <SelectValue placeholder="Preferred Branch *" />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {branchSortedOptions.map((b) => (
                          <SelectItem key={b.id} value={b.id} className={CLEAN_SELECT_ITEM_CLASS}>
                            {b.displayName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      value={mode}
                      onValueChange={(val) => {
                        if (val === 'Online Classroom') return;
                        setMode(val);
                      }}
                    >
                      <SelectTrigger className={CLEAN_SELECT_TRIGGER_CLASS}>
                        <SelectValue placeholder="Mode *" />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {ADMISSION_MODE_OPTIONS.map((m) => {
                          const disabled = m === 'Online Classroom';
                          return (
                            <SelectItem
                              key={m}
                              value={m}
                              disabled={disabled}
                              className={cn(CLEAN_SELECT_ITEM_CLASS, disabled && 'opacity-50')}
                            >
                              {m}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Row 3: Student Full Name * */}
                  <Input
                    value={studentName}
                    onChange={(e) => setStudentName(toTitleCase(e.target.value))}
                    placeholder="Student Full Name *"
                    className={`${CLEAN_INPUT_CLASS} capitalize`}
                  />

                  {/* Row 4: Father Name * & Father Occupation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Input
                      value={fatherName}
                      onChange={(e) => setFatherName(toTitleCase(e.target.value))}
                      placeholder="Father Name *"
                      className={`${CLEAN_INPUT_CLASS} capitalize`}
                    />
                    <Input
                      value={fatherOccupation}
                      onChange={(e) => setFatherOccupation(toTitleCase(e.target.value))}
                      placeholder="Father Occupation (Optional)"
                      className={`${CLEAN_INPUT_CLASS} capitalize`}
                    />
                  </div>

                  {/* Row 5: Mother Name & Mother Occupation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Input
                      value={motherName}
                      onChange={(e) => setMotherName(toTitleCase(e.target.value))}
                      placeholder="Mother Name (Optional)"
                      className={`${CLEAN_INPUT_CLASS} capitalize`}
                    />
                    <Input
                      value={motherOccupation}
                      onChange={(e) => setMotherOccupation(toTitleCase(e.target.value))}
                      placeholder="Mother Occupation (Optional)"
                      className={`${CLEAN_INPUT_CLASS} capitalize`}
                    />
                  </div>

                  {/* Row 6: Date of Birth (DD-MM-YYYY) * & Gender * */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className={WRAPPED_UNDERLINE_BOX_CLS}>
                      <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
                      <Input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="Date of Birth (DD-MM-YYYY) *"
                        value={dobInput}
                        onChange={(e) => handleDateDigitsInput(e.target.value, dobInput, setDobInput)}
                        className={`${WRAPPED_UNDERLINE_INNER_INPUT_CLS} tabular-nums`}
                      />
                    </div>

                    <Select
                      value={gender}
                      onValueChange={(val) => setGender(val as 'Male' | 'Female' | 'Other')}
                    >
                      <SelectTrigger className={CLEAN_SELECT_TRIGGER_CLASS}>
                        <SelectValue placeholder="Gender *" />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        <SelectItem value="Male" className={CLEAN_SELECT_ITEM_CLASS}>
                          Male
                        </SelectItem>
                        <SelectItem value="Female" className={CLEAN_SELECT_ITEM_CLASS}>
                          Female
                        </SelectItem>
                        <SelectItem value="Other" className={CLEAN_SELECT_ITEM_CLASS}>
                          Other
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Row 7: Aadhar No. (Optional) & APAAR ID (Optional) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Input
                      type="tel"
                      inputMode="numeric"
                      maxLength={12}
                      value={aadharNumber}
                      onChange={(e) => setAadharNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
                      placeholder="Aadhar No. (Optional)"
                      className={CLEAN_INPUT_CLASS}
                    />
                    <Input
                      maxLength={20}
                      value={apaarId}
                      onChange={(e) =>
                        setApaarId(e.target.value.replace(/[^a-zA-Z0-9-]/g, '').toUpperCase())
                      }
                      placeholder="APAAR ID (Optional)"
                      className={`${CLEAN_INPUT_CLASS} uppercase placeholder:normal-case`}
                    />
                  </div>

                  {/* Row 8: Separate Class * & Batch * Dropdowns */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Select
                      key={admissionBranchId || 'no-branch'}
                      disabled={!admissionBranchId || classesForSelectedBranch.length === 0}
                      value={admissionClassId}
                      onValueChange={(val) => {
                        setAdmissionClassId(val);
                        setBatchId('');
                      }}
                    >
                      <SelectTrigger
                        className={cn(
                          CLEAN_SELECT_TRIGGER_CLASS,
                          (!admissionBranchId || classesForSelectedBranch.length === 0) &&
                            'cursor-not-allowed opacity-65'
                        )}
                      >
                        <SelectValue
                          placeholder={
                            !admissionBranchId
                              ? 'Select Branch First *'
                              : classesForSelectedBranch.length === 0
                                ? 'No Classes in Branch'
                                : 'Class / Course *'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {classesForSelectedBranch.map((c) => (
                          <SelectItem key={c.id} value={c.id} className={CLEAN_SELECT_ITEM_CLASS}>
                            {c.name}
                            {c.division ? ` — ${c.division}` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      key={`${admissionBranchId || 'nb'}-${admissionClassId || 'nc'}`}
                      disabled={!admissionClassId || batchesForSelectedClass.length === 0}
                      value={batchId}
                      onValueChange={setBatchId}
                    >
                      <SelectTrigger
                        className={cn(
                          CLEAN_SELECT_TRIGGER_CLASS,
                          (!admissionClassId || batchesForSelectedClass.length === 0) &&
                            'cursor-not-allowed opacity-65'
                        )}
                      >
                        <SelectValue
                          placeholder={
                            !admissionClassId
                              ? 'Select Class First *'
                              : batchesForSelectedClass.length === 0
                                ? 'No Batches in Class'
                                : 'Batch *'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {batchesForSelectedClass.map((b) => (
                          <SelectItem key={b.id} value={b.id} className={CLEAN_SELECT_ITEM_CLASS}>
                            {b.name} • ₹{(b.monthlyFee || 0).toLocaleString('en-IN')}/mo
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Row 9: Board * & Medium * */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Select
                      value={board}
                      onValueChange={(val) => {
                        setBoard(val);
                        if (val !== 'OTHER') setOtherBoard('');
                      }}
                    >
                      <SelectTrigger className={CLEAN_SELECT_TRIGGER_CLASS}>
                        <SelectValue placeholder="Board *" />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {ADMISSION_BOARD_OPTIONS.map((b) => (
                          <SelectItem key={b} value={b} className={CLEAN_SELECT_ITEM_CLASS}>
                            {b}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={medium} onValueChange={setMedium}>
                      <SelectTrigger className={CLEAN_SELECT_TRIGGER_CLASS}>
                        <SelectValue placeholder="Medium *" />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {ADMISSION_MEDIUM_OPTIONS.map((m) => (
                          <SelectItem key={m} value={m} className={CLEAN_SELECT_ITEM_CLASS}>
                            {m}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {board === 'OTHER' && (
                    <Input
                      value={otherBoard}
                      onChange={(e) => setOtherBoard(e.target.value)}
                      placeholder="Specify Board Name (e.g., ICSE / IB / NIOS) *"
                      className={CLEAN_INPUT_CLASS}
                    />
                  )}

                  {/* Row 10: Blood Group & Joining Date (ERP Feature) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Select value={bloodGroup} onValueChange={setBloodGroup}>
                      <SelectTrigger className={CLEAN_SELECT_TRIGGER_CLASS}>
                        <SelectValue placeholder="Blood Group" />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                          <SelectItem key={bg} value={bg} className={CLEAN_SELECT_ITEM_CLASS}>
                            Blood Group: {bg}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className={WRAPPED_UNDERLINE_BOX_CLS}>
                      <Calendar className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
                      <span className="text-[11.5px] font-medium text-slate-400 mr-1.5 shrink-0 select-none">
                        Join:
                      </span>
                      <Input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="DD-MM-YYYY *"
                        aria-label="Joining Date (DD-MM-YYYY)"
                        value={joiningDateInput}
                        onChange={(e) =>
                          handleDateDigitsInput(e.target.value, joiningDateInput, setJoiningDateInput)
                        }
                        className={`${WRAPPED_UNDERLINE_INNER_INPUT_CLS} tabular-nums`}
                      />
                    </div>
                  </div>
                </>
              )}

              {currentStep === 2 && (
                <>
                  {/* Top Section: Father Contact, Mother Contact, Student Contact on left + Passport Photo Crop Box on right */}
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_94px] gap-x-5 gap-y-3.5">
                    <div className="sm:col-start-1 sm:row-start-1">
                      <CleanMobileInput
                        value={fatherPhone}
                        onDigitsChange={(digits) => setFatherPhone(digits)}
                        placeholder="Father Contact *"
                      />
                    </div>
                    <div className="sm:col-start-1 sm:row-start-2">
                      <CleanMobileInput
                        value={motherPhone}
                        onDigitsChange={(digits) => setMotherPhone(digits)}
                        placeholder="Mother Contact (Optional)"
                      />
                    </div>
                    <div className="sm:col-start-1 sm:row-start-3">
                      <CleanMobileInput
                        value={phone}
                        onDigitsChange={(digits) => setPhone(digits)}
                        placeholder="Student Contact (Optional)"
                      />
                    </div>

                    {/* Desktop 35x45mm Passport Photo Box + Crop */}
                    <div className="hidden sm:flex flex-col items-center justify-start gap-1.5 self-start pt-0.5 w-[94px] sm:col-start-2 sm:row-start-1 sm:row-span-3">
                      <div
                        onClick={() => {
                          if (photoDataUrl) {
                            setActiveCropImage(photoDataUrl);
                            setIsCropOpen(true);
                          } else {
                            photoInputRef.current?.click();
                          }
                        }}
                        className="w-[94px] aspect-[3.5/4.5] rounded-[9px] bg-slate-50/70 dark:bg-slate-900/60 border border-dashed border-slate-300 dark:border-slate-700 hover:border-[#2864E8] transition-all flex flex-col items-center justify-center overflow-hidden relative group shrink-0 cursor-pointer shadow-xs"
                        title={
                          photoDataUrl
                            ? 'Click to crop & adjust photo'
                            : 'Click to upload passport photo'
                        }
                      >
                        {photoDataUrl ? (
                          <>
                            <img
                              src={photoDataUrl}
                              alt="Passport Photo"
                              className="w-full h-full object-cover block"
                            />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[9px] font-semibold uppercase gap-0.5">
                              <Crop className="w-3.5 h-3.5" />
                              <span>Adjust</span>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center gap-0.5 p-1 text-center select-none">
                            <Camera className="w-4 h-4 text-slate-400 group-hover:text-[#2864E8]" />
                            <span className="text-[9px] font-semibold text-slate-600 dark:text-slate-300">
                              Photo
                            </span>
                            <span className="text-[7.5px] text-slate-400 font-mono leading-none">
                              35×45mm
                            </span>
                          </div>
                        )}
                      </div>

                      {photoDataUrl ? (
                        <div className="flex flex-col gap-1 w-[94px]">
                          <div className="flex items-center gap-1 w-[94px]">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setActiveCropImage(photoDataUrl);
                                setIsCropOpen(true);
                              }}
                              className="h-6 px-1 text-[10px] font-semibold rounded-[5px] border-slate-200 text-[#2864E8] bg-white hover:bg-blue-50 cursor-pointer flex-1 gap-0.5"
                            >
                              <Crop className="w-2.5 h-2.5" />
                              <span>Crop</span>
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => photoInputRef.current?.click()}
                              className="h-6 px-1 text-[10px] font-semibold rounded-[5px] border-slate-200 text-slate-600 bg-white hover:bg-slate-100 cursor-pointer flex-1"
                            >
                              Change
                            </Button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPhotoDataUrl(null);
                              setActiveCropImage(null);
                            }}
                            className="h-5 w-full rounded-[5px] text-[10px] font-medium text-rose-500 hover:bg-rose-50 inline-flex items-center justify-center gap-0.5 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => photoInputRef.current?.click()}
                          className="h-6 px-2 text-[10.5px] font-semibold rounded-[5px] border-slate-200 text-[#2864E8] bg-white hover:bg-blue-50 cursor-pointer w-[94px] gap-1"
                        >
                          <Upload className="w-2.5 h-2.5" />
                          <span>Upload</span>
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Email & Emergency Contact */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value.toLowerCase())}
                      placeholder="Email Address (Optional)"
                      className={CLEAN_INPUT_CLASS}
                    />

                    <CleanMobileInput
                      value={emergencyContact}
                      onDigitsChange={(digits) => setEmergencyContact(digits)}
                      placeholder="Emergency No. (Optional)"
                    />
                  </div>

                  {/* Full Residential Address * */}
                  <Input
                    value={address}
                    onChange={(e) => setAddress(toTitleCase(e.target.value))}
                    placeholder="Full Residential Address *"
                    className={`${CLEAN_INPUT_CLASS} capitalize`}
                  />

                  {/* State *, City *, Pincode */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    <Select
                      value={stateName}
                      onValueChange={(val) => {
                        setStateName(val);
                        const nextCities = getCitiesForState(val);
                        if (city && !nextCities.includes(city)) {
                          setCity('');
                          setCustomCity('');
                        }
                      }}
                    >
                      <SelectTrigger className={CLEAN_SELECT_TRIGGER_CLASS}>
                        <SelectValue placeholder="State *" />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {INDIAN_STATES.map((st) => (
                          <SelectItem key={st} value={st} className={CLEAN_SELECT_ITEM_CLASS}>
                            {st}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      key={stateName || 'no-state'}
                      disabled={!stateName}
                      value={city}
                      onValueChange={(val) => {
                        setCity(val);
                        if (val !== 'Other') setCustomCity('');
                      }}
                    >
                      <SelectTrigger
                        className={cn(
                          CLEAN_SELECT_TRIGGER_CLASS,
                          !stateName && 'cursor-not-allowed opacity-65'
                        )}
                      >
                        <SelectValue placeholder={stateName ? 'City *' : 'Select State First *'} />
                      </SelectTrigger>
                      <SelectContent className={CLEAN_SELECT_CONTENT_CLASS}>
                        {availableCities.map((c) => (
                          <SelectItem key={c} value={c} className={CLEAN_SELECT_ITEM_CLASS}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Input
                      type="tel"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Pincode (Optional)"
                      className={CLEAN_INPUT_CLASS}
                    />
                  </div>

                  {city === 'Other' && (
                    <Input
                      value={customCity}
                      onChange={(e) => setCustomCity(toTitleCase(e.target.value))}
                      placeholder="Enter City / Town Name *"
                      className={`${CLEAN_INPUT_CLASS} capitalize`}
                    />
                  )}

                  {/* Previous Education & Scholarship Test */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    <Input
                      value={previousSchool}
                      onChange={(e) => setPreviousSchool(toTitleCase(e.target.value))}
                      placeholder="Previous School (Optional)"
                      className={`${CLEAN_INPUT_CLASS} capitalize`}
                    />
                    <Input
                      value={previousPercentage}
                      onChange={(e) => setPreviousPercentage(e.target.value)}
                      placeholder="Prev % / Grade (Optional)"
                      className={CLEAN_INPUT_CLASS}
                    />
                    <Input
                      value={scholarshipTest}
                      onChange={(e) => setScholarshipTest(e.target.value)}
                      placeholder="Scholarship Test (Optional)"
                      className={CLEAN_INPUT_CLASS}
                    />
                  </div>

                  {/* Mobile Passport Photo Row */}
                  <div className="sm:hidden flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200/90 bg-slate-50/60">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        onClick={() => {
                          if (photoDataUrl) {
                            setActiveCropImage(photoDataUrl);
                            setIsCropOpen(true);
                          } else {
                            photoInputRef.current?.click();
                          }
                        }}
                        className="w-[48px] h-[62px] rounded-[7px] bg-white border border-dashed border-slate-300 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer"
                      >
                        {photoDataUrl ? (
                          <img src={photoDataUrl} alt="Photo" className="w-full h-full object-cover" />
                        ) : (
                          <Camera className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-slate-700 block">
                          Passport Photo (35×45mm)
                        </span>
                        <span className="text-[10.5px] text-slate-400">
                          {photoDataUrl ? 'Uploaded & Cropped' : 'Optional / Tap Upload'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {photoDataUrl && (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setActiveCropImage(photoDataUrl);
                              setIsCropOpen(true);
                            }}
                            className="h-7 px-2 text-[11px] font-semibold text-[#2864E8] cursor-pointer"
                          >
                            Crop
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setPhotoDataUrl(null);
                              setActiveCropImage(null);
                            }}
                            className="h-7 px-2 text-[11px] font-semibold text-rose-500 border-rose-200 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => photoInputRef.current?.click()}
                        className="h-7 px-2.5 text-[11px] font-semibold cursor-pointer"
                      >
                        {photoDataUrl ? 'Change' : 'Upload'}
                      </Button>
                    </div>
                  </div>

                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />

                  {/* ERP Fee Controls: Fee Plan, Due Day, Scholarship ₹ & Discount % (Preserved from ERP Form) */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 sm:gap-4 pt-1 border-t border-slate-100">
                    <div className={WRAPPED_UNDERLINE_BOX_CLS}>
                      <span className="text-[11px] font-medium text-slate-400 mr-2 shrink-0 select-none">
                        Plan:
                      </span>
                      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setFeeType('monthly')}
                          className={`cursor-pointer ${
                            feeType === 'monthly' ? 'text-[#2864E8]' : 'text-slate-400 hover:text-slate-600'
                          }`}
                        >
                          Monthly
                        </button>
                        <span className="text-slate-300">/</span>
                        <button
                          type="button"
                          onClick={() => setFeeType('yearly_package')}
                          className={`cursor-pointer ${
                            feeType === 'yearly_package' ? 'text-[#2864E8]' : 'text-slate-400 hover:text-slate-600'
                          }`}
                        >
                          Yearly
                        </button>
                      </div>
                    </div>

                    <div className={WRAPPED_UNDERLINE_BOX_CLS}>
                      <span className="text-[11px] font-medium text-slate-400 mr-2 shrink-0 select-none">
                        Due Day:
                      </span>
                      <Input
                        type="number"
                        min={1}
                        max={28}
                        value={dueDayOfMonth}
                        onChange={(e) =>
                          setDueDayOfMonth(Math.min(28, Math.max(1, Number(e.target.value) || 10)))
                        }
                        className={`${WRAPPED_UNDERLINE_INNER_INPUT_CLS} font-mono tabular-nums`}
                      />
                    </div>

                    <div className={WRAPPED_UNDERLINE_BOX_CLS}>
                      <span className="text-[11px] font-medium text-slate-400 mr-1.5 shrink-0 select-none">
                        Scholarship ₹:
                      </span>
                      <Input
                        type="number"
                        min={0}
                        max={selectedBatch?.monthlyFee || 100000}
                        value={discountAmount || ''}
                        placeholder="0"
                        onChange={(e) => {
                          const maxBase = selectedBatch?.monthlyFee || 0;
                          const amt = Math.min(maxBase, Math.max(0, Number(e.target.value) || 0));
                          setDiscountAmount(amt);
                          setDiscountPercent(
                            maxBase > 0 ? Number(((amt / maxBase) * 100).toFixed(1)) : 0
                          );
                        }}
                        className={`${WRAPPED_UNDERLINE_INNER_INPUT_CLS} font-mono text-emerald-700 tabular-nums`}
                      />
                    </div>

                    <div className={WRAPPED_UNDERLINE_BOX_CLS}>
                      <span className="text-[11px] font-medium text-slate-400 mr-1.5 shrink-0 select-none">
                        Discount %:
                      </span>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        step="0.1"
                        value={discountPercent || ''}
                        placeholder="0"
                        onChange={(e) => {
                          const maxBase = selectedBatch?.monthlyFee || 0;
                          const pct = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                          setDiscountPercent(pct);
                          setDiscountAmount(Math.round((maxBase * pct) / 100));
                        }}
                        className={`${WRAPPED_UNDERLINE_INNER_INPUT_CLS} font-mono text-emerald-700 tabular-nums`}
                      />
                    </div>
                  </div>

                  {/* Extra / Additional Subjects (Preserved Inside Step 2 of ERP Form) */}
                  <div className="rounded-xl border border-[#E8EDF3] bg-[#F8FAFC]/80 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B1B43]">
                        Extra / Additional Subjects ({additionalSubjects.length})
                      </span>
                      <span className="text-[11px] font-medium text-violet-600">
                        {addlMonthlyFeeTotal > 0 ? `+₹${addlMonthlyFeeTotal}/mo` : 'Optional add-on'}
                      </span>
                    </div>
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                      <Input
                        placeholder="Subject name (e.g. Computer)"
                        value={newAddlSubName}
                        onChange={(e) => setNewAddlSubName(toTitleCase(e.target.value))}
                        className="h-8 text-xs bg-white flex-1"
                      />
                      <Input
                        type="number"
                        min={0}
                        placeholder="Fee ₹/mo"
                        value={newAddlSubFee}
                        onChange={(e) => setNewAddlSubFee(e.target.value)}
                        className="h-8 text-xs font-mono bg-white w-28"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleAddAdditionalSubject}
                        className="h-8 px-3 text-xs font-semibold border-[#2864E8]/40 text-[#2864E8] hover:bg-blue-50 cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Add
                      </Button>
                    </div>
                    {additionalSubjects.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {additionalSubjects.map((sub) => (
                          <span
                            key={sub.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-violet-200 text-xs font-medium text-slate-800"
                          >
                            <span>{sub.name}</span>
                            <span className="font-mono text-violet-600 font-semibold">+₹{sub.fee}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setAdditionalSubjects((prev) => prev.filter((s) => s.id !== sub.id))
                              }
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {currentStep === 3 && (
                <div className="space-y-3">
                  {/* Top Highlighted Photo & Identity Strip */}
                  <div className="rounded-lg bg-[#F8FAFD] dark:bg-slate-900/55 border border-[#E6EEF8] px-4 py-2.5 flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      title="Edit photo in Step 2"
                      className="w-[46px] h-[58px] rounded-[4px] shrink-0 overflow-hidden flex flex-col items-center justify-center bg-white border border-slate-200 cursor-pointer"
                    >
                      {photoDataUrl ? (
                        <img src={photoDataUrl} alt="Student" className="w-full h-full object-cover" />
                      ) : (
                        <>
                          <Camera className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-[8px] font-medium text-slate-400 mt-0.5">Photo</span>
                        </>
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h4 className="text-[14.5px] font-semibold text-[#171717] dark:text-white truncate">
                          {studentName || 'Student Name —'}
                        </h4>
                        <span className="text-[10.5px] font-semibold font-mono text-[#2864E8] bg-[#E9EFF8] px-2 py-0.5 rounded-[4px]">
                          {nextUniqueId}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#525252] mt-0.5">
                        <span className="font-medium text-[#262626]">
                          {selectedBranchDisplayName || '—'}
                        </span>
                        {selectedBatchClass && selectedBatch && (
                          <span>
                            {' '}• {selectedBatchClass.name} — {selectedBatch.name}
                          </span>
                        )}
                        <span> • {admissionSession} • {mode}</span>
                      </div>
                      <p className="text-[11px] text-[#737373] mt-0.5">
                        Board: {resolvedBoard || '—'} • Medium: {medium || '—'}
                        {enrolledSubjects.length > 0 &&
                          ` • Subjects: ${enrolledSubjects.join(', ')}`}
                      </p>
                    </div>
                  </div>

                  {/* Section 1: Student & Parent Details */}
                  <section className="rounded-lg border border-neutral-200/90 px-4 py-3">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="w-[18px] h-[18px] rounded-full border border-neutral-300 text-[9.5px] font-semibold text-[#262626] flex items-center justify-center">
                          1
                        </span>
                        <h3 className="text-[10px] font-semibold uppercase tracking-[0.03em] text-[#171717]">
                          Student &amp; Parent Details
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(1)}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-[#2864E8] hover:bg-blue-50/70 cursor-pointer"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2.5">
                      <ReviewDetailItem label="Date of Birth" value={dobInput} />
                      <ReviewDetailItem label="Gender / Blood" value={`${gender || '—'} / ${bloodGroup || 'O+'}`} />
                      <ReviewDetailItem label="Academic Session" value={admissionSession} />
                      <ReviewDetailItem label="Classroom Mode" value={mode} />
                      <ReviewDetailItem label="Board" value={resolvedBoard} />
                      <ReviewDetailItem label="Medium" value={medium} />
                      <ReviewDetailItem label="Aadhar No." value={aadharNumber} />
                      <ReviewDetailItem label="APAAR ID" value={apaarId} />
                      <ReviewDetailItem label="Father Name" value={fatherName} />
                      <ReviewDetailItem label="Father Occupation" value={fatherOccupation} />
                      <ReviewDetailItem label="Mother Name" value={motherName} />
                      <ReviewDetailItem label="Mother Occupation" value={motherOccupation} />
                    </div>
                  </section>

                  {/* Section 2: Contact, Address & Academic Details */}
                  <section className="rounded-lg border border-neutral-200/90 px-4 py-3">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="w-[18px] h-[18px] rounded-full border border-neutral-300 text-[9.5px] font-semibold text-[#262626] flex items-center justify-center">
                          2
                        </span>
                        <h3 className="text-[10px] font-semibold uppercase tracking-[0.03em] text-[#171717]">
                          Contact, Address &amp; Academic Details
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(2)}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-[#2864E8] hover:bg-blue-50/70 cursor-pointer"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5">
                      <ReviewDetailItem label="Father Contact" value={fatherPhone ? `+91 ${fatherPhone}` : ''} />
                      <ReviewDetailItem label="Mother Contact" value={motherPhone ? `+91 ${motherPhone}` : ''} />
                      <ReviewDetailItem label="Student Contact" value={phone ? `+91 ${phone}` : ''} />
                      <ReviewDetailItem label="Emergency Contact" value={emergencyContact ? `+91 ${emergencyContact}` : ''} />
                      <ReviewDetailItem label="Email" value={email} />
                      <ReviewDetailItem label="Photo Attached" value={photoDataUrl ? 'Attached ✓' : 'Not Uploaded'} />
                      <ReviewDetailItem label="State / City / Pin" value={[stateName, resolvedCity, pincode].filter(Boolean).join(', ')} />
                      <ReviewDetailItem label="Full Address" value={address} className="col-span-2" />
                      <ReviewDetailItem label="Previous School" value={previousSchool} />
                      <ReviewDetailItem label="Prev % / Grade" value={previousPercentage} />
                      <ReviewDetailItem label="Scholarship Test" value={scholarshipTest} />
                    </div>
                  </section>

                  {/* Section 3: ERP Course, Subjects & Fee Agreement */}
                  <section className="rounded-lg border border-neutral-200/90 px-4 py-3">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="w-[18px] h-[18px] rounded-full border border-neutral-300 text-[9.5px] font-semibold text-[#262626] flex items-center justify-center">
                          3
                        </span>
                        <h3 className="text-[10px] font-semibold uppercase tracking-[0.03em] text-[#171717]">
                          ERP Enrollment, Subjects &amp; Fee Confirmation
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCurrentStep(2)}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-[#2864E8] hover:bg-blue-50/70 cursor-pointer"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5">
                      <ReviewDetailItem label="Joining Date" value={joiningDateInput} />
                      <ReviewDetailItem label="Monthly Due Day" value={`${dueDayOfMonth}th`} />
                      <ReviewDetailItem
                        label="Fee Plan"
                        value={feeType === 'yearly_package' ? 'Yearly Package' : 'Monthly Fee'}
                      />
                      <ReviewDetailItem
                        label="Scholarship"
                        value={
                          discountAmount > 0
                            ? `${discountPercent}% (-₹${discountAmount.toLocaleString('en-IN')}/mo)`
                            : 'None'
                        }
                      />
                      <ReviewDetailItem
                        label="Net Payable"
                        value={
                          feeType === 'yearly_package'
                            ? `₹${netYearlyPreview.toLocaleString('en-IN')}/yr`
                            : `₹${netMonthlyPreview.toLocaleString('en-IN')}/mo`
                        }
                      />
                      <ReviewDetailItem
                        label="ID Card Valid Till"
                        value={formatDateShort(validTillPreview)}
                      />
                      <ReviewDetailItem
                        label="Enrolled Subjects"
                        value={enrolledSubjects.length > 0 ? enrolledSubjects.join(', ') : '—'}
                        className="col-span-2 sm:col-span-3"
                      />
                      {additionalSubjects.length > 0 && (
                        <ReviewDetailItem
                          label="Extra / Additional Subjects"
                          value={additionalSubjects.map((s) => `${s.name} (+₹${s.fee}/mo)`).join(', ')}
                          className="col-span-2 sm:col-span-3"
                        />
                      )}
                    </div>
                  </section>

                  {/* Declaration Checkbox with Terms & Conditions Link */}
                  <div className="pt-0.5 flex items-start gap-2.5">
                    <Checkbox
                      id="erp-admission-declaration"
                      checked={acceptedTerms}
                      onCheckedChange={(checked) => setAcceptedTerms(Boolean(checked))}
                      className="mt-0.5 border-slate-400 data-[state=checked]:bg-[#2864E8] data-[state=checked]:border-[#2864E8] cursor-pointer"
                    />
                    <label
                      htmlFor="erp-admission-declaration"
                      className="text-[11.5px] font-normal text-slate-600 leading-[1.5] cursor-pointer"
                    >
                      I hereby declare that I have read the{' '}
                      <a
                        href="/terms-conditions"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#2864E8] font-medium underline underline-offset-2 hover:text-[#1E4ED8]"
                      >
                        Terms &amp; Conditions
                      </a>
                      . The details, photo, batch placement, and fee agreement entered above are correct and approved for institute ERP admission.
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Action Bar */}
            <div className="px-5 sm:px-7 py-3 border-t border-slate-100 bg-[#F8FBFF]/60 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-2">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep((s) => (s === 3 ? 2 : 1))}
                  className="group cursor-pointer h-[38px] px-1 flex items-center gap-1.5 text-[12px] font-bold tracking-[0.08em] uppercase text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 group-hover:-translate-x-0.5 transition-all" />
                  <span>BACK</span>
                </button>
              ) : (
                <div />
              )}

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="group h-[38px] px-1 font-bold text-[12px] sm:text-[12.5px] tracking-[0.08em] uppercase text-[#2864E8] hover:text-[#1E4ED8] cursor-pointer flex items-center gap-1.5 transition-colors ml-auto"
                >
                  <span>NEXT STEP</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#2864E8] group-hover:translate-x-0.5 transition-transform" />
                </button>
              ) : (
                <div className="flex items-center gap-2 ml-auto">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsPreviewOpen(true)}
                    className="h-9 px-3.5 rounded-lg text-xs font-semibold tracking-[0.04em] uppercase border-slate-200 bg-white text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#2864E8]" />
                    <span>PREVIEW</span>
                  </Button>
                  <Button
                    type="submit"
                    className="h-9 px-4 rounded-lg font-semibold text-xs tracking-[0.04em] uppercase bg-[#2864E8] hover:bg-[#1E4ED8] text-white shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>COMPLETE ADMISSION ({nextUniqueId})</span>
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* RIGHT 5 COLS: Live Batch Summary, Fee Breakdown, Subjects & Additional Subjects */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E6ECF4] bg-slate-50/55 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E8EDF3]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                Selected Batch Summary
              </span>
              <Badge className="bg-[#102A68] text-white text-[10.5px]">
                {selectedBatchClass?.name || 'Select Batch'}
              </Badge>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Branch</span>
                <span className="font-semibold text-[#0B1B43]">
                  {selectedBranchDisplayName || '—'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Batch Name</span>
                <span className="font-semibold text-[#0B1B43]">{selectedBatch?.name || '—'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Batch Duration</span>
                <span className="font-semibold text-[#0B1B43]">
                  {selectedBatch?.duration || '12 Months'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">ID Card Valid Till</span>
                <span className="font-semibold text-emerald-700">
                  {formatDateShort(validTillPreview)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Class Timings</span>
                <span className="font-semibold text-[#1D4ED8]">
                  {selectedBatch?.classTime || '—'}
                </span>
              </div>
            </div>

            {/* Live Fee Breakdown Card */}
            <div className="rounded-xl bg-white border border-[#E2E8F0] p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-700">
                  Fee Breakdown
                </span>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                  <button
                    type="button"
                    onClick={() => setFeeType('monthly')}
                    className={`cursor-pointer ${
                      feeType === 'monthly' ? 'text-[#2864E8]' : 'text-slate-400'
                    }`}
                  >
                    Monthly
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={() => setFeeType('yearly_package')}
                    className={`cursor-pointer ${
                      feeType === 'yearly_package' ? 'text-[#2864E8]' : 'text-slate-400'
                    }`}
                  >
                    Yearly
                  </button>
                </div>
              </div>

              <div className="space-y-1 text-slate-600">
                <div className="flex justify-between">
                  <span>Standard Fee:</span>
                  <span className="font-mono font-medium text-slate-800">
                    ₹
                    {(feeType === 'yearly_package'
                      ? selectedBatch?.courseFee || (selectedBatch?.monthlyFee || 0) * 12
                      : selectedBatch?.monthlyFee || 0
                    ).toLocaleString('en-IN')}
                    {feeType === 'yearly_package' ? '/yr' : '/mo'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Scholarship:</span>
                  <span className="font-mono font-medium text-emerald-600">
                    {discountPercent}% (-₹
                    {(feeType === 'yearly_package'
                      ? discountAmount * 12
                      : discountAmount
                    ).toLocaleString('en-IN')}
                    )
                  </span>
                </div>
                {addlMonthlyFeeTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Additional Subjects ({additionalSubjects.length}):</span>
                    <span className="font-mono font-medium text-violet-600">
                      +₹
                      {(feeType === 'yearly_package'
                        ? addlMonthlyFeeTotal * 12
                        : addlMonthlyFeeTotal
                      ).toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-baseline pt-2 border-t border-slate-100">
                <span className="font-semibold text-slate-900">Net Payable:</span>
                <span className="text-base font-bold text-[#2864E8] font-mono tabular-nums">
                  ₹
                  {(feeType === 'yearly_package'
                    ? netYearlyPreview
                    : netMonthlyPreview
                  ).toLocaleString('en-IN')}
                  <span className="text-[11px] font-normal text-slate-400 ml-0.5">
                    {feeType === 'yearly_package' ? '/yr' : '/mo'}
                  </span>
                </span>
              </div>
            </div>

            {/* Extra Additional Subjects Mini-Add */}
            <div className="rounded-xl bg-white border border-[#E2E8F0] p-3.5 space-y-2 text-xs">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-700 block">
                Additional Subjects (Optional)
              </span>
              {additionalSubjects.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {additionalSubjects.map((sub) => (
                    <span
                      key={sub.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-50 border border-violet-200 text-violet-700 text-[11px] font-medium"
                    >
                      <span>{sub.name}</span>
                      <span className="font-mono">+₹{sub.fee}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setAdditionalSubjects((prev) => prev.filter((x) => x.id !== sub.id))
                        }
                        className="text-violet-500 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Input
                  value={newAddlSubName}
                  onChange={(e) => setNewAddlSubName(toTitleCase(e.target.value))}
                  placeholder="Subject name..."
                  className="h-7 text-xs flex-1"
                />
                <Input
                  type="number"
                  min={0}
                  value={newAddlSubFee}
                  onChange={(e) => setNewAddlSubFee(e.target.value)}
                  placeholder="₹/mo"
                  className="h-7 text-xs w-20 font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddAdditionalSubject}
                  className="h-7 px-2.5 rounded-md bg-[#2864E8] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Batch Enrolled Subjects & Teachers */}
            {selectedBatch &&
              (selectedBatch.subjects.length > 0 ||
                (selectedBatch.subjectTeachers && selectedBatch.subjectTeachers.length > 0)) && (
                <div className="pt-2 border-t border-[#E8EDF3] space-y-2.5">
                  {selectedBatch.subjects.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#475E82]">
                        Enrolled Subjects (Click to toggle)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {getOrderedSandboxBatchSubjects(selectedBatch).map((sub) => {
                          const active = enrolledSubjects.includes(sub);
                          return (
                            <button
                              key={sub}
                              type="button"
                              onClick={() => toggleEnrolledSubject(sub)}
                              className={`px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                                active
                                  ? 'bg-blue-50 border-[#2864E8]/40 text-[#1D4ED8]'
                                  : 'bg-white border-slate-200 text-slate-400 line-through'
                              }`}
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {selectedBatch.subjectTeachers && selectedBatch.subjectTeachers.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#475E82]">
                        Assigned Teachers &amp; Timings
                      </p>
                      <div className="space-y-1.5">
                        {selectedBatch.subjectTeachers.map((st, idx) => (
                          <div
                            key={`${st.teacherId}-${st.subjectName}-${idx}`}
                            className="rounded-lg border border-[#E8EDF3] bg-white px-3 py-1.5 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-[#0B1B43]">{st.subjectName}</span>
                              <span className="text-[#64748B]"> • {st.teacherName}</span>
                            </div>
                            {formatSandboxSlotTiming(st.slotTime, st.scheduleDays) && (
                              <span className="text-[10.5px] font-semibold text-[#1D4ED8] bg-[#EEF4FF] px-2 py-0.5 rounded shrink-0">
                                {formatSandboxSlotTiming(st.slotTime, st.scheduleDays)}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
          </div>
        </div>
      </div>
        </CardContent>
      </Card>

      {/* Passport Photo Crop Modal (Matches Actual Admission Form) */}
      <PhotoCropModal
        isOpen={isCropOpen}
        imageSrc={activeCropImage}
        onClose={() => setIsCropOpen(false)}
        onApplyCrop={async (_croppedDataUrl, fileBlob) => {
          const compressed = await compressSandboxStudentPhoto(fileBlob, 360, 0.8);
          setPhotoDataUrl(compressed || _croppedDataUrl);
          setActiveCropImage(compressed || _croppedDataUrl);
          setIsCropOpen(false);
          toast({
            title: 'Photo adjusted & confirmed',
            description: 'Passport photograph is ready for ERP admission & ID card.',
          });
        }}
      />

      {/* In-ERP A4 Printable Admission Form Preview Modal */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white p-5 sm:p-7 rounded-2xl border border-slate-200">
          <DialogHeader className="border-b border-slate-200 pb-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#2864E8] block">
                  IDL EDUCATION • ERP ADMISSION FORM PREVIEW
                </span>
                <DialogTitle className="text-lg font-extrabold text-[#0B1F4B] mt-0.5">
                  Admission Application {admissionSession || '2026-2027'}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 mt-0.5">
                  ID: <strong className="font-mono text-[#2864E8]">{nextUniqueId}</strong> •{' '}
                  {selectedBranchDisplayName || 'Branch Not Selected'} •{' '}
                  {selectedBatchClass?.name || 'Class'} — {selectedBatch?.name || 'Batch'}
                </DialogDescription>
              </div>
              <div className="w-[70px] h-[88px] rounded-md border border-slate-300 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center">
                {photoDataUrl ? (
                  <img src={photoDataUrl} alt="Student" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[9px] font-semibold text-slate-400 uppercase text-center px-1">
                    35×45mm Photo
                  </span>
                )}
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-b border-slate-100 pb-3">
              <ReviewDetailItem label="Student Full Name" value={studentName} />
              <ReviewDetailItem label="Father Name" value={fatherName} />
              <ReviewDetailItem label="Father Occupation" value={fatherOccupation} />
              <ReviewDetailItem label="Mother Name" value={motherName} />
              <ReviewDetailItem label="Mother Occupation" value={motherOccupation} />
              <ReviewDetailItem label="DOB / Gender / Blood" value={`${dobInput || '—'} • ${gender || '—'} • ${bloodGroup || 'O+'}`} />
              <ReviewDetailItem label="Board / Medium" value={`${resolvedBoard || '—'} • ${medium || '—'}`} />
              <ReviewDetailItem label="Aadhar Number" value={aadharNumber} />
              <ReviewDetailItem label="APAAR ID" value={apaarId} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-b border-slate-100 pb-3">
              <ReviewDetailItem label="Father Contact" value={fatherPhone ? `+91 ${fatherPhone}` : ''} />
              <ReviewDetailItem label="Mother Contact" value={motherPhone ? `+91 ${motherPhone}` : ''} />
              <ReviewDetailItem label="Student Contact" value={phone ? `+91 ${phone}` : ''} />
              <ReviewDetailItem label="Emergency Contact" value={emergencyContact ? `+91 ${emergencyContact}` : ''} />
              <ReviewDetailItem label="Email" value={email} />
              <ReviewDetailItem label="Location" value={[stateName, resolvedCity, pincode].filter(Boolean).join(', ')} />
              <ReviewDetailItem label="Residential Address" value={address} className="col-span-2 sm:col-span-3" />
              <ReviewDetailItem label="Previous School" value={previousSchool} />
              <ReviewDetailItem label="Prev Marks / Grade" value={previousPercentage} />
              <ReviewDetailItem label="Scholarship / Test" value={scholarshipTest} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F8FAFC] p-3 rounded-lg border border-slate-200/80">
              <ReviewDetailItem label="Joining Date" value={joiningDateInput} />
              <ReviewDetailItem label="ID Valid Till" value={formatDateShort(validTillPreview)} />
              <ReviewDetailItem label="Due Day" value={`${dueDayOfMonth}th of month`} />
              <ReviewDetailItem
                label="Net Payable"
                value={
                  feeType === 'yearly_package'
                    ? `₹${netYearlyPreview.toLocaleString('en-IN')}/yr`
                    : `₹${netMonthlyPreview.toLocaleString('en-IN')}/mo`
                }
              />
              <ReviewDetailItem
                label="Enrolled Subjects"
                value={enrolledSubjects.join(', ')}
                className="col-span-2 sm:col-span-4"
              />
              {additionalSubjects.length > 0 && (
                <ReviewDetailItem
                  label="Extra Subjects"
                  value={additionalSubjects.map((s) => `${s.name} (+₹${s.fee}/mo)`).join(', ')}
                  className="col-span-2 sm:col-span-4"
                />
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="h-9 px-3.5 text-xs font-semibold gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#2864E8]" />
              <span>Print Form</span>
            </Button>
            <Button
              type="button"
              onClick={() => setIsPreviewOpen(false)}
              className="h-9 px-4 text-xs font-semibold bg-[#2864E8] hover:bg-[#1E4ED8] text-white cursor-pointer"
            >
              Close Preview
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Website Admission Import Dialog for Test ERP Hub */}
      <Dialog open={isWebImportOpen} onOpenChange={setIsWebImportOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[82vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <Download className="w-4 h-4 text-[#2864E8]" />
              <span>Import Website Classroom Admission into Test ERP</span>
            </DialogTitle>
            <DialogDescription>
              Pick any Classroom admission submitted on the website to auto-fill all student, parent, photo &amp; academic fields.
            </DialogDescription>
          </DialogHeader>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <Input
              value={webImportSearch}
              onChange={(e) => setWebImportSearch(e.target.value)}
              placeholder="Search student name, ref ID, branch..."
              className="h-8 pl-8 text-xs"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 py-1 max-h-[380px]">
            {webImportLoading ? (
              <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-[#2864E8]" />
                <span>Loading website admissions...</span>
              </div>
            ) : (
              webImportItems
                .filter((item) => {
                  const q = webImportSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    (item.studentName || '').toLowerCase().includes(q) ||
                    (item.studentId || '').toLowerCase().includes(q) ||
                    (item.branch || '').toLowerCase().includes(q)
                  );
                })
                .map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white hover:border-[#2864E8]/45 transition-colors"
                  >
                    <div className="space-y-0.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-[#2864E8]">{item.studentId}</span>
                        <span className="font-bold text-slate-900">{item.studentName}</span>
                        {item.status === 'pending_approval' ? (
                          <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 gap-1">
                            <Clock className="w-2.5 h-2.5" /> Pending Approval
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Approved
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {item.branch} • {item.classApplied} • Mobile: {item.studentPhone || item.fatherPhone}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleApplyWebsiteAdmission(item)}
                      className="h-8 bg-[#2864E8] hover:bg-[#1E4ED8] text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      Load into Form
                    </Button>
                  </div>
                ))
            )}
            {!webImportLoading && webImportItems.length === 0 && (
              <p className="text-center text-xs text-slate-500 py-10">
                No pending or approved website Classroom admissions found.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
