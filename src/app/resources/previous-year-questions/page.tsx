'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { StudyResourceBreadcrumb } from '@/components/study-resources/study-resource-breadcrumb';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
    Download, 
    FileText, 
    Search, 
    ArrowRight, 
    HelpCircle, 
    X, 
    Plus, 
    Minus,
    Sigma,
    TestTube2,
    Atom,
    FlaskConical,
    Dna,
    BookText,
    Landmark,
    Globe,
    TrendingUp,
    Users,
    Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getPreviousYearQuestions, getSignedUrlForPdf } from '@/app/actions';
import type { TPreviousYearQuestion, SubjectWithPapers, Paper } from '@/app/actions/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from "@/components/ui/badge";

const toTitleCase = (str: string) => {
  if (!str) return '';
  return str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const SubjectIcon = ({ name, className }: { name: string, className?: string }) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('math')) return <Sigma className={className} />;
    if (lowerName.includes('science')) return <TestTube2 className={className} />;
    if (lowerName.includes('physics')) return <Atom className={className} />;
    if (lowerName.includes('chemistry')) return <FlaskConical className={className} />;
    if (lowerName.includes('biology')) return <Dna className={className} />;
    if (lowerName.includes('english')) return <BookText className={className} />;
    if (lowerName.includes('history') || lowerName.includes('social') || lowerName.includes('pol')) return <Landmark className={className} />;
    if (lowerName.includes('geography')) return <Globe className={className} />;
    if (lowerName.includes('economics')) return <TrendingUp className={className} />;
    if (lowerName.includes('sociology')) return <Users className={className} />;
    return <FileText className={className} />;
};

function PreviousYearQuestionsContent() {
    const searchParams = useSearchParams();
    const classParam = searchParams.get('class');
    const [questions, setQuestions] = useState<TPreviousYearQuestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClass, setSelectedClass] = useState<string>('');
    const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);
    const [expandedYearId, setExpandedYearId] = useState<string | null>(null);
    const { toast } = useToast();

    const matchTargetClass = (classList: string[], target: string | null) => {
        if (!target || !classList.length) return null;
        const clean = target.trim().toLowerCase();
        const direct = classList.find(c => c.trim().toLowerCase() === clean);
        if (direct) return direct;
        const targetDigits = clean.match(/\d+/)?.[0];
        if (targetDigits) {
            const numMatch = classList.find(c => c.match(/\d+/)?.[0] === targetDigits);
            if (numMatch) return numMatch;
        }
        return classList.find(c => c.toLowerCase().includes(clean) || clean.includes(c.toLowerCase())) || null;
    };

    useEffect(() => {
        const fetchQuestions = async () => {
            setLoading(true);
            const result = await getPreviousYearQuestions();
            if (result.success && result.data) {
                const fetchedQuestions = result.data as TPreviousYearQuestion[];
                setQuestions(fetchedQuestions);
                const initialClasses = Array.from(new Set(fetchedQuestions.map(q => q.exam))).sort();
                if (initialClasses.length > 0) {
                    const matched = matchTargetClass(initialClasses, classParam);
                    const defaultClass = matched || initialClasses.find(c => c.includes('10')) || initialClasses[0];
                    setSelectedClass(defaultClass);
                }
            }
            setLoading(false);
        };
        fetchQuestions();
    }, [classParam]);

    const toggleSubject = (id: string) => {
        setExpandedSubjectId(prev => (prev === id ? null : id));
    };

    const toggleYear = (year: string) => {
        setExpandedYearId(prev => (prev === year ? null : year));
    };

    const classes = useMemo(() => {
        if (questions.length === 0) return [];
        const uniqueClasses = Array.from(new Set(questions.map(q => q.exam))).sort();
        return uniqueClasses;
    }, [questions]);

    useEffect(() => {
        if (classParam && classes.length > 0) {
            const matched = matchTargetClass(classes, classParam);
            if (matched && matched !== selectedClass) {
                setSelectedClass(matched);
            }
        }
    }, [classParam, classes]);

    useEffect(() => {
        setExpandedSubjectId(null);
    }, [selectedClass]);

    const filteredQuestions = useMemo(() => {
        return questions.filter(q => {
            const matchesClass = selectedClass === '' || q.exam === selectedClass;
            const lowerSearch = searchTerm.toLowerCase();
            const matchesSearch = searchTerm === '' || 
                                q.title?.toLowerCase().includes(lowerSearch) || 
                                q.exam.toLowerCase().includes(lowerSearch) ||
                                (Array.isArray(q.subjects) && q.subjects.some(s => 
                                    s.name.toLowerCase().includes(lowerSearch) ||
                                    (Array.isArray(s.papers) && s.papers.some(p => p.title.toLowerCase().includes(lowerSearch)))
                                ));
            
            return matchesClass && matchesSearch;
        });
    }, [questions, selectedClass, searchTerm]);

    const groupedByYear = useMemo(() => {
        return filteredQuestions.reduce((acc, q) => {
            const year = q.year.toString();
            if (!acc[year]) {
                acc[year] = [];
            }
            acc[year].push(q);
            return acc;
        }, {} as Record<string, TPreviousYearQuestion[]>);
    }, [filteredQuestions]);

    useEffect(() => {
        const availableYears = Object.keys(groupedByYear).sort((a,b) => parseInt(b) - parseInt(a));
        if (availableYears.length > 0 && !expandedYearId) {
            setExpandedYearId(availableYears[0]);
        }
    }, [groupedByYear, expandedYearId]);

    const handleDownload = async (pdfUrl: string | undefined) => {
        if (!pdfUrl) {
            toast({ variant: "destructive", title: "Error", description: "No PDF file available." });
            return;
        }
        const result = await getSignedUrlForPdf(pdfUrl);
        if (result.success && result.url) {
            window.open(result.url, '_blank');
        } else {
            toast({ variant: "destructive", title: "Error", description: result.message });
        }
    };

    const renderSkeleton = () => (
        <div className="space-y-6">
            {[...Array(3)].map((_, index) => (
                <Card key={index} className="overflow-hidden">
                    <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                    <CardContent className="p-6 space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            ))}
        </div>
    );

    return (
        <div className="container mx-auto py-8 md:py-12 px-4 md:px-6 max-w-6xl">
            <StudyResourceBreadcrumb
                className="mb-6"
                items={[
                    { label: 'Home', href: '/' },
                    { label: 'Study Resources', href: '/#free-learning-resources' },
                    { label: 'Previous Year Papers' },
                    ...(selectedClass ? [{ label: selectedClass }] : []),
                ]}
            />
            <div className="mb-12 space-y-8 animate-fade-in-up">
                {/* Premium Search Bar */}
                <div className="relative mx-auto bg-white border border-gray-300 rounded-sm flex items-center h-12 md:h-16 shadow-none transition-all focus-within:border-primary/50">
                    <div className="pl-3 md:pl-5 pr-2 md:pr-3">
                        <Search className="h-5 w-5 md:h-7 md:w-7 text-black" strokeWidth={2.5} />
                    </div>
                    <Input
                        type="text"
                        placeholder="Search Previous Year Papers (e.g. Maths 2024)..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm md:text-lg placeholder:text-gray-400 placeholder:font-light bg-transparent h-full"
                    />
                    {searchTerm && (
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-full mr-2" 
                            onClick={() => setSearchTerm('')}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                    <Separator orientation="vertical" className="h-8 md:h-10 mx-2 hidden sm:block bg-gray-300" />
                    <Button variant="ghost" className="hidden sm:flex flex-col h-full rounded-none px-4 md:px-8 items-center justify-center gap-0.5 hover:bg-gray-50 transition-colors">
                        <ArrowRight className="h-5 w-5 md:h-6 md:w-6 text-black" strokeWidth={1.5} />
                        <span className="text-[8px] md:text-[9px] font-bold text-gray-600 uppercase tracking-tight">Search papers</span>
                    </Button>
                </div>

                {/* Minimalist Horizontal Class Filter */}
                <div className="overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="flex justify-start md:justify-center items-center gap-8 whitespace-nowrap px-4 sm:px-0">
                        {loading ? (
                            [...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 w-20 rounded-md" />)
                        ) : (
                            classes.map(className => (
                                <button
                                    key={className}
                                    onClick={() => setSelectedClass(className)}
                                    className={cn(
                                        "text-sm font-medium transition-all duration-300 pb-2 border-b-2 outline-none focus:outline-none",
                                        selectedClass === className 
                                        ? 'text-primary border-primary' 
                                        : 'text-muted-foreground/60 border-transparent hover:text-foreground hover:border-muted-foreground/20'
                                    )}
                                >
                                    {className}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <main className="space-y-4">
                {loading ? (
                    renderSkeleton()
                ) : Object.keys(groupedByYear).length > 0 ? (
                    Object.entries(groupedByYear)
                        .sort(([yearA], [yearB]) => parseInt(yearB) - parseInt(yearA))
                        .map(([year, questionsInYear]) => {
                            const isYearExpanded = expandedYearId === year;
                            const subjectsForYear = questionsInYear.flatMap(q => 
                                (Array.isArray(q.subjects) ? q.subjects : [])
                            );

                            const groupedSubjects = subjectsForYear.reduce((acc, subject) => {
                                if (!acc[subject.name]) {
                                    acc[subject.name] = [];
                                }
                                acc[subject.name].push(...(subject.papers || []));
                                return acc;
                            }, {} as Record<string, Paper[]>);

                            const filteredGroupedSubjects = Object.entries(groupedSubjects).filter(([subjectName, papers]) => {
                                if (searchTerm === '') return true;
                                const lowerSearch = searchTerm.toLowerCase();
                                return subjectName.toLowerCase().includes(lowerSearch) || 
                                       papers.some(p => p.title.toLowerCase().includes(lowerSearch));
                            });

                            if (filteredGroupedSubjects.length === 0) return null;

                            return (
                                <Card key={year} className="animate-fade-in-up overflow-hidden border-muted-foreground/10 mb-4 bg-muted/5 rounded-2xl">
                                    <button 
                                        onClick={() => toggleYear(year)}
                                        className="w-full text-left focus:outline-none group"
                                    >
                                        <div className={cn(
                                            "flex items-center gap-4 p-3 md:p-4 transition-all duration-300",
                                            isYearExpanded ? "bg-primary/[0.02] border-b" : "bg-white"
                                        )}>
                                            <h2 className="text-xl md:text-2xl font-black tracking-tighter text-foreground group-hover:text-primary transition-colors">CBSE {year} (PYQ)</h2>
                                            <div className="h-[2px] flex-1 bg-gradient-to-r from-primary/30 via-primary/10 to-transparent rounded-full" />
                                            <div className={cn(
                                                "flex h-8 w-8 items-center justify-center rounded-full border border-primary/10 transition-all duration-300",
                                                isYearExpanded ? "bg-primary text-white" : "bg-primary/5 text-primary"
                                            )}>
                                                {isYearExpanded ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                                            </div>
                                        </div>
                                    </button>
                                    
                                    {isYearExpanded && (
                                        <div className="p-4 md:p-6 flex flex-col gap-2 bg-white/50">
                                            {filteredGroupedSubjects.map(([subjectName, papers]) => {
                                                const expansionKey = `${year}-${subjectName}`;
                                                const isExpanded = expandedSubjectId === expansionKey;

                                                return (
                                                    <Card key={subjectName} className={cn(
                                                        "overflow-hidden border-muted-foreground/10 hover:border-primary/30 transition-all duration-300 bg-white rounded-lg mb-2 last:mb-0",
                                                        isExpanded && "ring-1 ring-primary/20"
                                                    )}>
                                                        <button 
                                                            onClick={() => toggleSubject(expansionKey)}
                                                            className="w-full text-left focus:outline-none group"
                                                        >
                                                            <CardHeader className={cn(
                                                                "py-2.5 px-4 md:py-3 md:px-5 flex flex-row items-center justify-between transition-colors duration-300",
                                                                isExpanded ? "bg-primary/[0.05]" : "bg-white"
                                                            )}>
                                                                <CardTitle className="text-[13px] md:text-sm font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                                                                    <SubjectIcon name={subjectName} className="w-4 h-4 text-primary" />
                                                                    {toTitleCase(subjectName)} (PYQ) {year}
                                                                </CardTitle>
                                                                <div className={cn(
                                                                    "flex h-6 w-6 items-center justify-center rounded-full border border-primary/10 transition-all duration-300",
                                                                    isExpanded ? "bg-primary text-white" : "bg-primary/5 text-primary"
                                                                )}>
                                                                    {isExpanded ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                                                                </div>
                                                            </CardHeader>
                                                        </button>
                                                        {isExpanded && (
                                                            <CardContent className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                                                {papers.map((paper, pIdx) => (
                                                                    <div key={pIdx} className="group flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-transparent hover:border-primary/10 transition-all duration-300">
                                                                        <div className="flex items-center gap-3">
                                                                            <div className={cn(
                                                                                "p-2 rounded-lg transition-transform group-hover:scale-110",
                                                                                "bg-blue-500/5 text-blue-600"
                                                                            )}>
                                                                                <SubjectIcon name={subjectName} className="w-4 h-4" />
                                                                            </div>
                                                                            <div className="space-y-0.5">
                                                                                <p className="text-[11px] font-black uppercase tracking-tight text-foreground/80 leading-tight line-clamp-1">{toTitleCase(paper.title)}</p>
                                                                                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">{toTitleCase(subjectName)} {year}</p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="flex items-center gap-1">
                                                                            <Button 
                                                                                variant="ghost" 
                                                                                size="icon" 
                                                                                className="h-8 w-8 text-blue-600 hover:bg-blue-50"
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    handleDownload(paper.pdfUrl);
                                                                                }} 
                                                                                disabled={!paper.pdfUrl}
                                                                            >
                                                                                <Eye className="h-4 w-4" />
                                                                            </Button>
                                                                            <Button 
                                                                                variant="ghost" 
                                                                                size="icon" 
                                                                                className="h-8 w-8 text-emerald-600 hover:bg-emerald-50"
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    handleDownload(paper.pdfUrl);
                                                                                }} 
                                                                                disabled={!paper.pdfUrl}
                                                                            >
                                                                                <Download className="h-4 w-4" />
                                                                            </Button>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </CardContent>
                                                        )}
                                                    </Card>
                                                );
                                            })}
                                        </div>
                                    )}
                                </Card>
                            );
                        })
                ) : (
                    <div className="text-center py-24 animate-fade-in-up">
                        <div className="bg-muted p-6 rounded-full w-fit mx-auto mb-6">
                            <HelpCircle className="w-12 h-12 text-muted-foreground opacity-20" />
                        </div>
                        <h3 className="text-xl font-black text-foreground uppercase tracking-tight">No Papers Found</h3>
                        <p className="text-sm text-muted-foreground font-bold mt-2">Try adjusting your search or filters.</p>
                        <Button variant="link" className="mt-4 font-black uppercase text-[10px] tracking-widest" onClick={() => {
                            setSearchTerm('');
                        }}>
                            Clear all filters
                        </Button>
                    </div>
                )}
            </main>
        </div>
    );
}

export default function PreviousYearQuestionsPage() {
    return (
        <Suspense fallback={
            <div className="container mx-auto py-12 px-4 flex flex-col items-center justify-center min-h-[60vh]">
                <Skeleton className="h-16 w-full max-w-5xl rounded-sm mb-12" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)}
                </div>
            </div>
        }>
            <PreviousYearQuestionsContent />
        </Suspense>
    );
}
