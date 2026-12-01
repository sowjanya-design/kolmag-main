import {
  Briefcase, Handshake, ClipboardCheck, FileText, Users, Building2, Code2, ShieldCheck, Cloud, Sparkles,
  Database, Bug, Layers, Cpu, GraduationCap, Search, MapPin, Clock, ArrowRight, ChevronDown, Menu, X,
  Mail, Phone, CheckCircle2, AlertTriangle, Info, Upload, Calendar, UserCheck, Lock, Eye, Scale, Filter,
  BookOpen, Send, Building, Target, Zap, Award,
} from 'lucide-react';

const map = {
  briefcase: Briefcase, handshake: Handshake, clipboard: ClipboardCheck, file: FileText, users: Users,
  building: Building2, code: Code2, shield: ShieldCheck, cloud: Cloud, spark: Sparkles, database: Database,
  bug: Bug, layers: Layers, cpu: Cpu, grad: GraduationCap, search: Search, pin: MapPin, clock: Clock,
  arrow: ArrowRight, down: ChevronDown, menu: Menu, x: X, mail: Mail, phone: Phone, check: CheckCircle2,
  warn: AlertTriangle, info: Info, upload: Upload, calendar: Calendar, usercheck: UserCheck, lock: Lock,
  eye: Eye, scale: Scale, filter: Filter, book: BookOpen, send: Send, office: Building, target: Target,
  zap: Zap, award: Award,
};

export default function Icon({ name, className, ...rest }) {
  const C = map[name] || Briefcase;
  return <C aria-hidden="true" className={name === 'arrow' ? `arrow ${className || ''}` : className} strokeWidth={1.9} {...rest} />;
}
