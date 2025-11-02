import { useEffect, useRef, useState } from "react";
import { useEffectOnce, useLocalStorage } from "react-use";
import { contactDelete, contactList } from "../../lib/api/contact-api";
import { alertConfirm, alertError, alertSuccess } from "../../lib/alert";
import { Link } from "react-router";
import type { Contact } from "../../lib/type";

export const ContactList = () => {
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const searchFormContentRef = useRef<HTMLDivElement>(null);
  const toggleIconRef = useRef<HTMLElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [reload, setReload] = useState(false);

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [token] = useLocalStorage("token", ""); // Replace with actual token retrieval logic

  useEffectOnce(() => {
    const toggleButton = toggleButtonRef.current;
    const searchFormContent = searchFormContentRef.current;
    const toggleIcon = toggleIconRef.current;

    if (!toggleButton || !searchFormContent || !toggleIcon) return;

    Object.assign(searchFormContent.style, {
      transition:
        "max-height 0.3s ease-in-out, opacity 0.3s ease-in-out, margin 0.3s ease-in-out",
      overflow: "hidden",
      maxHeight: "0px",
      opacity: "0",
      marginTop: "0",
    });
    // Add transition for smooth animation

    function toggleForm() {
      const form = searchFormContentRef.current;
      const icon = toggleIconRef.current;
      if (!form || !icon) return;

      const isOpen = form.style.maxHeight !== "0px";

      if (isOpen) {
        Object.assign(form.style, {
          maxHeight: "0px",
          opacity: "0", // Add opacity transition
          marginTop: "0",
        });
        icon.classList.replace("fa-chevron-up", "fa-chevron-down");
      } else {
        Object.assign(form.style, {
          maxHeight: `${form.scrollHeight}px`, // Adjust as needed
          opacity: "1", // Add opacity transition
          marginTop: "1rem",
        });
        icon.classList.replace("fa-chevron-down", "fa-chevron-up");
      }
    }

    toggleButton.addEventListener("click", toggleForm);

    return () => {
      toggleButton.removeEventListener("click", toggleForm);
    };
  });

  async function handlePageChange(newPage: number) {
    setPage(newPage);
    setReload(!reload);
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setReload(!reload);
  }

  async function fetchContacts() {
    if (!token) {
      console.warn("Token tidak ditemukan. Tidak bisa memuat kontak.");
      return;
    }
    const response = await contactList(token, {
      name,
      email,
      phone,
      page,
    });
    const responseBody = await response.json();
    console.log("Fetched contacts:", responseBody);

    if (response.status === 200) {
      setTotalPage(responseBody.paging.total_page);
      setContacts(responseBody.data);
    } else {
      await alertError(responseBody.errors);
    }
  }

  function getPages() {
    const pages = [];
    for (let i = 1; i <= totalPage; i++) {
      pages.push(i);
    }
    return pages;
  }

  async function handleDeleteContact(contactId: number) {
    if (!token) {
      console.warn("Token tidak ditemukan. Tidak bisa menghapus kontak.");
      return;
    }

    if (!(await alertConfirm("This action cannot be undone."))) {
      return;
    } else {
      const response = await contactDelete(token, contactId);
      const responseBody = await response.json();
      console.log("Delete contact response:", responseBody);
      if (response.status === 200) {
        await alertSuccess("Contact deleted successfully.");
        setReload(!reload);
      } else {
        await alertError(responseBody.errors);
      }
    }
  }

  useEffect(() => {
    fetchContacts().then(() => console.log("Contacts fetched"));
  }, [reload]);

  return (
    <div>
      <div>
        <div className="flex items-center mb-6">
          <i className="fas fa-users text-blue-400 text-2xl mr-3" />
          <h1 className="text-2xl font-bold text-white">My Contacts</h1>
        </div>
        {/* Search form */}
        <div className="bg-gray-800 bg-opacity-80 rounded-xl shadow-custom border border-gray-700 p-6 mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <i className="fas fa-search text-blue-400 mr-3" />
              <h2 className="text-xl font-semibold text-white">
                Search Contacts
              </h2>
            </div>
            <button
              type="button"
              id="toggleSearchForm"
              className="text-gray-300 hover:text-white hover:bg-gray-700 p-2 rounded-full focus:outline-none transition-all duration-200"
              ref={toggleButtonRef}
            >
              <i
                className="fas fa-chevron-down text-lg"
                id="toggleSearchIcon"
                ref={toggleIconRef}
              />
            </button>
          </div>
          <div
            id="searchFormContent"
            className="mt-4"
            ref={searchFormContentRef}
          >
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label
                    htmlFor="search_name"
                    className="block text-gray-300 text-sm font-medium mb-2"
                  >
                    Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fas fa-user text-gray-500" />
                    </div>
                    <input
                      type="text"
                      id="search_name"
                      name="search_name"
                      className="w-full pl-10 pr-3 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                      placeholder="Search by name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="search_email"
                    className="block text-gray-300 text-sm font-medium mb-2"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fas fa-envelope text-gray-500" />
                    </div>
                    <input
                      type="text"
                      id="search_email"
                      name="search_email"
                      className="w-full pl-10 pr-3 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                      placeholder="Search by email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="search_phone"
                    className="block text-gray-300 text-sm font-medium mb-2"
                  >
                    Phone
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fas fa-phone text-gray-500" />
                    </div>
                    <input
                      type="text"
                      id="search_phone"
                      name="search_phone"
                      className="w-full pl-10 pr-3 py-3 bg-gray-700 bg-opacity-50 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                      placeholder="Search by phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-5 text-right">
                <button
                  type="submit"
                  className="px-5 py-3 bg-gradient text-white rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 font-medium shadow-lg transform hover:-translate-y-0.5"
                >
                  <i className="fas fa-search mr-2" /> Search
                </button>
              </div>
            </form>
          </div>
        </div>
        {/* Contact cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Create New Contact Card */}
          <div className="bg-gray-800 bg-opacity-80 rounded-xl shadow-custom overflow-hidden border-2 border-dashed border-gray-700 card-hover animate-fade-in">
            <Link to="/dashboard/contacts/create" className="block p-6 h-full">
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-20 h-20 bg-gradient rounded-full flex items-center justify-center mb-5 shadow-lg transform transition-transform duration-300 hover:scale-110">
                  <i className="fas fa-user-plus text-3xl text-white" />
                </div>
                <h2 className="text-xl font-semibold text-white mb-3">
                  Create New Contact
                </h2>
                <p className="text-gray-300">Add a new contact to your list</p>
              </div>
            </Link>
          </div>
          {/* Contact Card 1 */}
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="bg-gray-800 bg-opacity-80 rounded-xl shadow-custom border border-gray-700 overflow-hidden card-hover animate-fade-in"
            >
              <div className="p-6">
                <a
                  href="detail_contact.html"
                  className="block cursor-pointer hover:bg-gray-700 rounded-lg transition-all duration-200 p-3"
                >
                  <div className="flex items-center mb-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mr-3 shadow-md">
                      <i className="fas fa-user text-white" />
                    </div>
                    <h2 className="text-xl font-semibold text-white hover:text-blue-300 transition-colors duration-200">
                      {contact.first_name} {contact.last_name}
                    </h2>
                  </div>
                  <div className="space-y-3 text-gray-300 ml-2">
                    <p className="flex items-center">
                      <i className="fas fa-user-tag text-gray-500 w-6" />
                      <span className="font-medium w-24">First Name:</span>
                      <span>{contact.first_name}</span>
                    </p>
                    <p className="flex items-center">
                      <i className="fas fa-user-tag text-gray-500 w-6" />
                      <span className="font-medium w-24">Last Name:</span>
                      <span>{contact.last_name}</span>
                    </p>
                    <p className="flex items-center">
                      <i className="fas fa-envelope text-gray-500 w-6" />
                      <span className="font-medium w-24">Email:</span>
                      <span>{contact.email}</span>
                    </p>
                    <p className="flex items-center">
                      <i className="fas fa-phone text-gray-500 w-6" />
                      <span className="font-medium w-24">Phone:</span>
                      <span>{contact.phone}</span>
                    </p>
                  </div>
                </a>
                <div className="mt-4 flex justify-end space-x-3">
                  <Link
                    to={`/dashboard/contacts/${contact.id}/edit`}
                    className="px-4 py-2 bg-gradient text-white rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 font-medium shadow-md flex items-center"
                  >
                    <i className="fas fa-edit mr-2" /> Edit
                  </Link>
                  <button
                    onClick={() => handleDeleteContact(contact.id)}
                    className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 font-medium shadow-md flex items-center"
                  >
                    <i className="fas fa-trash-alt mr-2" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Pagination */}
        <div className="mt-10 flex justify-center">
          <nav className="flex items-center space-x-3 bg-gray-800 bg-opacity-80 rounded-xl shadow-custom border border-gray-700 p-3 animate-fade-in">
            {page > 1 && (
              <a
                onClick={() => handlePageChange(page - 1)}
                href="#"
                className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 flex items-center"
              >
                <i className="fas fa-chevron-left mr-2" /> Previous
              </a>
            )}
            {getPages().map((pageNumber) => (
              <a
                key={pageNumber}
                onClick={() => handlePageChange(pageNumber)}
                href="#"
                className={`px-4 py-2 ${
                  pageNumber === page
                    ? "bg-gradient text-white font-medium shadow-md rounded-lg hover:opacity-90"
                    : "bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600"
                } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200`}
              >
                {pageNumber}
              </a>
            ))}

            {page < totalPage && (
              <a
                onClick={() => handlePageChange(page + 1)}
                href="#"
                className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 flex items-center"
              >
                Next <i className="fas fa-chevron-right ml-2" />
              </a>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
};
