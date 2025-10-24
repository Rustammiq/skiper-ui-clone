"use client";
import { useTheme } from '../../../contexts/ThemeContext';
import { X, Download, Send, Edit, Eye, FileText, User, Calendar, Euro, CheckCircle, XCircle, Clock } from 'lucide-react';
import StatusBadge from './StatusBadge';

interface OfferDetailsModalProps {
  offer: any;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (offer: any) => void;
  onSend?: (offer: any) => void;
  onDownload?: (offer: any) => void;
}

export default function OfferDetailsModal({
  offer,
  isOpen,
  onClose,
  onEdit,
  onSend,
  onDownload
}: OfferDetailsModalProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!isOpen || !offer) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('nl-NL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle className="w-5 h-5 text-chart-2" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'sent':
        return <Send className="w-5 h-5 text-primary" />;
      case 'draft':
        return <Edit className="w-5 h-5 text-yellow-500" />;
      case 'expired':
        return <Clock className="w-5 h-5 text-muted-foreground" />;
      default:
        return <FileText className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={`relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border shadow-2xl ${
        isDark 
          ? 'bg-card border-border' 
          : 'bg-white border-border'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${
          isDark ? 'border-border' : 'border-border'
        }`}>
          <div className="flex items-center gap-4">
            {getStatusIcon(offer.status)}
            <div>
              <h2 className={`text-2xl font-bold ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                {offer.title}
              </h2>
              <p className={`text-sm ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                {offer.id} • Versie {offer.version}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={offer.status} size="lg" />
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                isDark 
                  ? 'hover:bg-card text-muted-foreground hover:text-foreground' 
                  : 'hover:bg-card text-muted-foreground hover:text-muted-foreground'
              }`}
              aria-label="Sluiten"
              title="Sluiten"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Client Info */}
              <div className={`p-4 rounded-lg border ${
                isDark ? 'bg-card/50 border-border' : 'bg-card border-border'
              }`}>
                <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Klant Informatie
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <User className={`w-4 h-4 ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`} />
                    <div>
                      <p className={`font-medium ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {offer.client}
                      </p>
                      <p className={`text-sm ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                        {offer.clientEmail}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className={`w-4 h-4 ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`} />
                    <div>
                      <p className={`font-medium ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                        Vervaldatum
                      </p>
                      <p className={`text-sm ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                        {formatDate(offer.dueDate)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Beschrijving
                </h3>
                <p className={`${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                  {offer.description}
                </p>
              </div>

              {/* Items */}
              <div>
                <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Offerte Items
                </h3>
                <div className="space-y-3">
                  {offer.items.map((item: any, index: number) => (
                    <div key={index} className={`p-4 rounded-lg border ${
                      isDark ? 'bg-card/50 border-border' : 'bg-card border-border'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className={`font-medium ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {item.name}
                          </h4>
                          <p className={`text-sm ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                            {item.description}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {formatCurrency(item.price)}
                          </p>
                          <p className={`text-sm ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                            {item.quantity}x
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              {offer.notes && (
                <div>
                  <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                    Notities
                  </h3>
                  <div className={`p-4 rounded-lg border ${
                    isDark ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200'
                  }`}>
                    <p className={`${isDark ? 'text-yellow-300' : 'text-yellow-800'}`}>
                      {offer.notes}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Amount */}
              <div className={`p-4 rounded-lg border ${
                isDark ? 'bg-chart-2/10 border-green-500/20' : 'bg-chart-2 border-green-200'
              }`}>
                <div className="flex items-center gap-3 mb-2">
                  <Euro className={`w-5 h-5 ${isDark ? 'text-chart-2' : 'text-chart-2'}`} />
                  <h3 className={`text-lg font-semibold ${isDark ? 'text-chart-2' : 'text-chart-2'}`}>
                    Totaal Bedrag
                  </h3>
                </div>
                <p className={`text-3xl font-bold ${isDark ? 'text-chart-2' : 'text-chart-2'}`}>
                  {formatCurrency(offer.amount)}
                </p>
              </div>

              {/* Timeline */}
              <div>
                <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Timeline
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <div>
                      <p className={`text-sm font-medium ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                        Aangemaakt
                      </p>
                      <p className={`text-xs ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                        {formatDate(offer.createdDate)}
                      </p>
                    </div>
                  </div>
                  {offer.sentDate && (
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-chart-2 rounded-full"></div>
                      <div>
                        <p className={`text-sm font-medium ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                          Verzonden
                        </p>
                        <p className={`text-xs ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                          {formatDate(offer.sentDate)}
                        </p>
                      </div>
                    </div>
                  )}
                  {offer.acceptedDate && (
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-chart-2 rounded-full"></div>
                      <div>
                        <p className={`text-sm font-medium ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                          Geaccepteerd
                        </p>
                        <p className={`text-xs ${isDark ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                          {formatDate(offer.acceptedDate)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div>
                <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Acties
                </h3>
                <div className="space-y-2">
                  <button
                    onClick={() => onDownload?.(offer)}
                    className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      isDark 
                        ? 'bg-card hover:bg-card text-muted-foreground' 
                        : 'bg-card hover:bg-card text-muted-foreground'
                    }`}
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </button>
                  {offer.status === 'draft' && (
                    <button
                      onClick={() => onSend?.(offer)}
                      className="w-full flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary text-foreground rounded-lg transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      Verstuur Offerte
                    </button>
                  )}
                  <button
                    onClick={() => onEdit?.(offer)}
                    className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      isDark 
                        ? 'bg-card hover:bg-card text-muted-foreground' 
                        : 'bg-card hover:bg-card text-muted-foreground'
                    }`}
                  >
                    <Edit className="w-4 h-4" />
                    Bewerken
                  </button>
                  <button
                    className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      isDark 
                        ? 'bg-card hover:bg-card text-muted-foreground' 
                        : 'bg-card hover:bg-card text-muted-foreground'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

