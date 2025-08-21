import { useState } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Download, Search, Mail, User } from "lucide-react";

// Mock data for volunteers
const mockVolunteers = [
  {
    id: 1,
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    registrationDate: "2025-08-10",
    status: "confirmed",
  },
  {
    id: 2,
    name: "Rahul Desai",
    email: "rahul.desai@example.com",
    registrationDate: "2025-08-11",
    status: "pending",
  },
  {
    id: 3,
    name: "Ananya Patel",
    email: "ananya.patel@example.com",
    registrationDate: "2025-08-12",
    status: "confirmed",
  },
  {
    id: 4,
    name: "Vikram Singh",
    email: "vikram.singh@example.com",
    registrationDate: "2025-08-13",
    status: "cancelled",
  },
  {
    id: 5,
    name: "Neha Gupta",
    email: "neha.gupta@example.com",
    registrationDate: "2025-08-14",
    status: "pending",
  },
];

export default function ManageRegistrations() {
  const [volunteers, setVolunteers] = useState(mockVolunteers);
  const [searchTerm, setSearchTerm] = useState("");

  // Activity details (would come from API/props in a real app)
  const activityDetails = {
    title: "Lake Cleanup Drive",
    date: "August 25, 2025",
    location: "Pashan Lake, Pune",
    confirmedCount: 15,
    totalSpots: 25,
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  // Handle status change
  const handleStatusChange = (volunteerId: number, newStatus: string) => {
    setVolunteers(
      volunteers.map((volunteer) =>
        volunteer.id === volunteerId
          ? { ...volunteer, status: newStatus }
          : volunteer
      )
    );
  };

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Filter volunteers based on search term
  const filteredVolunteers = volunteers.filter((volunteer) =>
    volunteer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle export to CSV
  const handleExportCSV = () => {
    // In a real app, this would generate and download a CSV file
    console.log("Exporting volunteer data to CSV...");
  };

  // Get status badge variant
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 hover:bg-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-800 hover:bg-red-200";
      default:
        return "";
    }
  };

  // Get status display text
  const getStatusDisplayText = (status: string) => {
    switch (status) {
      case "confirmed":
        return "Confirmed";
      case "pending":
        return "Pending Confirmation";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-16">
        <div className="container mx-auto px-4 py-8">
          {/* Back Link */}
          <Link
            to="/ngo-dashboard"
            className="inline-flex items-center text-primary hover:text-primary/80 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>

          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-4">
              Volunteers for {activityDetails.title}
            </h1>

            {/* Activity Stats */}
            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div>
                <span className="font-medium text-foreground">Date:</span>{" "}
                {activityDetails.date}
              </div>
              <div>
                <span className="font-medium text-foreground">Location:</span>{" "}
                {activityDetails.location}
              </div>
              <div>
                <span className="font-medium text-foreground">
                  Registrations:
                </span>{" "}
                {activityDetails.confirmedCount} / {activityDetails.totalSpots}{" "}
                Confirmed
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by volunteer name..."
                value={searchTerm}
                onChange={handleSearch}
                className="pl-10 w-full sm:w-[300px]"
              />
            </div>
            <Button
              variant="outline"
              onClick={handleExportCSV}
              className="w-full sm:w-auto"
            >
              <Download className="w-4 h-4 mr-2" />
              Export to CSV
            </Button>
          </div>

          {/* Volunteer Registrations Table */}
          <div className="border rounded-md overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Volunteer Name</TableHead>
                  <TableHead>Email Address</TableHead>
                  <TableHead>Registration Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVolunteers.length > 0 ? (
                  filteredVolunteers.map((volunteer) => (
                    <TableRow key={volunteer.id}>
                      <TableCell className="font-medium">
                        {volunteer.name}
                      </TableCell>
                      <TableCell>{volunteer.email}</TableCell>
                      <TableCell>
                        {formatDate(volunteer.registrationDate)}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={volunteer.status}
                          onValueChange={(value) =>
                            handleStatusChange(volunteer.id, value)
                          }
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue>
                              <Badge
                                variant="outline"
                                className={getStatusBadgeVariant(
                                  volunteer.status
                                )}
                              >
                                {getStatusDisplayText(volunteer.status)}
                              </Badge>
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">
                              <Badge
                                variant="outline"
                                className="bg-yellow-100 text-yellow-800"
                              >
                                Pending Confirmation
                              </Badge>
                            </SelectItem>
                            <SelectItem value="confirmed">
                              <Badge
                                variant="outline"
                                className="bg-green-100 text-green-800"
                              >
                                Confirmed
                              </Badge>
                            </SelectItem>
                            <SelectItem value="cancelled">
                              <Badge
                                variant="outline"
                                className="bg-red-100 text-red-800"
                              >
                                Cancelled
                              </Badge>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Send Message"
                          >
                            <Mail className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View Volunteer Profile"
                          >
                            <User className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No volunteers found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </div>
  );
}